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
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;

namespace SpamPigeon.Application.Requests.Nests
{
    public class DeleteNestUserCommand : IRequest
    {
        public long NestId { get; set; }
        public long UserId { get; set; }
    }

    public class DeleteNestUserCommandValidator : AbstractValidator<DeleteNestUserCommand>
    {
        public DeleteNestUserCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext) 
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var ownerId = await dbContext.Nests.Where(x => x.Id == command.NestId && x.Members.Any(y => y.UserId == command.UserId))
                        .Select(x => (long?)x.OwnerId)
                        .FirstOrDefaultAsync();

                    if (ownerId is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    if (ownerId == command.UserId) 
                    {
                        ctx.AddFailure("Owner cannot be deleted from their nest");
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(command.UserId, ownerId);
                    if (!authPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class DeleteNestUserCommandHandler : IRequestHandler<DeleteNestUserCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeleteNestUserCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeleteNestUserCommand request, CancellationToken cancellationToken)
        {
            var nestUser = await _dbContext.NestUsers.FirstAsync(x => x.NestId == request.NestId && x.UserId == request.UserId);

            var nestMembers = await _dbContext.Nests.Where(x => x.Id == nestUser.NestId && x.Members.Any(y => y.UserId == nestUser.UserId))
                .Select(x => x.Members.Select(x => x.UserId).ToArray())
                .FirstAsync();

            _dbContext.NestUsers.Remove(nestUser);
            await _dbContext.SaveChangesAsync();

            var notificationData = new
            {
                nestUser.NestId,
                DeletedUserId = nestUser.UserId
            };
            await _mediator.Publish(new RequestResultNotification("NestUserDeleted", nestMembers, notificationData));
        }
    }
}
