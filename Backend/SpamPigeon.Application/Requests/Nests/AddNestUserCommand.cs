using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Application.Notifications;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class AddNestUserCommand : IRequest
    {
        public long UserId { get; set; }
        public string JoinCode { get; set; }
    }

    public class AddNestUserCommandValidator : AbstractValidator<AddNestUserCommand>
    {
        public AddNestUserCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.UserId)
                .MustAsync(async (userId, _) => await userContext.IsLoggedUserOrAdmin(userId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                {
                    RuleFor(x => x.JoinCode)
                        .NotEmpty()
                        .DependentRules(() =>
                        {
                            RuleFor(x => x)
                                .CustomAsync(async (command, ctx, _) =>
                                {
                                    var members = await dbContext.Nests.Where(x => x.JoinCode == command.JoinCode)
                                        .Select(x => x.Members.Select(y => y.UserId))
                                        .FirstOrDefaultAsync();

                                    if (members is null)
                                    {
                                        ctx.AddFailure("Invalid join code");
                                        return;
                                    }

                                    if (members.Contains(command.UserId))
                                        ctx.AddFailure("User just is in the nest");
                                });
                        });
                });
        }
    }

    public class AddNestUserCommandHandler : IRequestHandler<AddNestUserCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public AddNestUserCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(AddNestUserCommand request, CancellationToken cancellationToken)
        {
            var nest = await _dbContext.Nests.Include(x => x.Members).FirstAsync(x => x.JoinCode == request.JoinCode);

            var newUser = new NestUser
            {
                NestId = nest.Id,
                UserId = request.UserId,
                JoinedAt = DateTime.UtcNow
            };
            nest.Members.Add(newUser);

            await _dbContext.SaveChangesAsync();

            var nestMembers = nest.Members.Select(x => x.UserId).ToArray();
            await _mediator.Publish(new RequestResultNotification("NestUserAdded", nestMembers, newUser));
        }
    }
}
