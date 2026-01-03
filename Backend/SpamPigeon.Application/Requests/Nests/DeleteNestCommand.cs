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
    public class DeleteNestCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeleteNestCommandValidator : AbstractValidator<DeleteNestCommand>
    {
        public DeleteNestCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (query, ctx, _) =>
                {
                    var authorId = await dbContext.Nests.Where(x => x.Id == query.Id)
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
                });
        }
    }

    public class DeleteNestCommandHandler : IRequestHandler<DeleteNestCommand>
    {
        private readonly IAppDbContext _dbContext;

        public DeleteNestCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(DeleteNestCommand request, CancellationToken cancellationToken)
        {
            var nest = await _dbContext.Nests.FindAsync(request.Id);
            _dbContext.Nests.Remove(nest);
            await _dbContext.SaveChangesAsync();
        }
    }
}
