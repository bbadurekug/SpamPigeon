using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Application.Notifications;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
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

                    var authorizationPassed = await userContext.IsLoggedUserOrAdmin(authorId);
                    if (!authorizationPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class DeletePrivateChatMessageCommandHandler : IRequestHandler<DeletePrivateChatMessageCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeletePrivateChatMessageCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeletePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages.FindAsync(request.Id);
            
            var chatOwners = await _dbContext.PrivateChats.Where(x => x.Id == message.PrivateChatId)
                .Select(x => new long[] { x.User1Id, x.User2Id })
                .FirstAsync();

            _dbContext.PrivateChatMessages.Remove(message);
            await _dbContext.SaveChangesAsync();

            await _mediator.Publish(new RequestResultNotification("PrivateChatMessageDeleted", chatOwners, new { MessageOldId = message.Id }));
        }
    }
}
