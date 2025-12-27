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

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class DeletePrivateChatMessageCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeletePrivateChatMessageCommandValidator : AbstractValidator<DeletePrivateChatMessageCommand>
    {
        public DeletePrivateChatMessageCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var authorId = await dbContext.PrivateChatMessages
                        .Where(x => x.Id == command.Id)
                        .Select(x => (long?)x.AuthorId)
                        .FirstOrDefaultAsync();

                    if (authorId is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var loggedUserId = userContext.UserId;
                    var authorizationPassed = authorId == loggedUserId || await userContext.IsAdminLogged();

                    if (!authorizationPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class DeletePrivateChatMessageCommandHandler : IRequestHandler<DeletePrivateChatMessageCommand>
    {
        private readonly IAppDbContext _dbContext;

        public DeletePrivateChatMessageCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(DeletePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages.FindAsync(request.Id);
            _dbContext.PrivateChatMessages.Remove(message);
            await _dbContext.SaveChangesAsync();
        }
    }
}
