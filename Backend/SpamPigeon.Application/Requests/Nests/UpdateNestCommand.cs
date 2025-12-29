using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class UpdateNestCommand : IRequest
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public long OwnerId { get; set; }
        public string ImageData { get; set; }
    }

    public class UpdateNestCommandValidator : AbstractValidator<UpdateNestCommand>
    {
        public UpdateNestCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var authorId = await dbContext.Nests.Where(x => x.Id == command.Id)
                        .Select(x => (long?)x.OwnerId)
                        .FirstOrDefaultAsync();

                    if (authorId is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(authorId);
                    if (!authPassed)
                        ctx.AddAccessDeniedFailure();
                })
                .DependentRules(() =>
                {
                    RuleFor(x => x.Name)
                        .NotEmpty()
                        .DependentRules(() =>
                            RuleFor(x => x)
                                .MustAsync(async (command, _) => !await dbContext.Nests.AnyAsync(x => x.Members.Any(y => y.UserId == command.OwnerId) && x.Name == command.Name))
                                .WithMessage("The owner just has nest with the name")
                        );

                    RuleFor(x => x.ImageData)
                        .Base64String()
                        .When(command => command.ImageData != null);
                });
        }
    }

    public class UpdateNestCommandHandler : IRequestHandler<UpdateNestCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public UpdateNestCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task Handle(UpdateNestCommand request, CancellationToken cancellationToken)
        {
            var nest = await _dbContext.Nests.FindAsync(request.Id);
            _mapper.Map(request, nest);
            await _dbContext.SaveChangesAsync();
        }
    }
}
