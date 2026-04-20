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
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class DeletePrivateChatCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeletePrivateChatCommandValidator : AbstractValidator<DeletePrivateChatCommand>
    {
        public DeletePrivateChatCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext) 
        {
            RuleFor(x => x.Id)
                .MustAsync(async (id, _) => await dbContext.PrivateChats.AnyAsync(x => x.Id == id))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                    RuleFor(x => x.Id)
                        .MustAsync(async (chatId, _) => await dbContext.PrivateChats.AnyAsync(x => x.Id == chatId && (x.User1Id == userContext.UserId || x.User2Id == userContext.UserId)) ||
                            await userContext.IsAdminLogged())
                        .WithAccessDeniedMessage()
                );
        }
    }

    public class DeletePrivateChatCommandHandler : IRequestHandler<DeletePrivateChatCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeletePrivateChatCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeletePrivateChatCommand request, CancellationToken cancellationToken)
        {
            var chat = await _dbContext.PrivateChats.FindAsync(request.Id);
            _dbContext.PrivateChats.Remove(chat);
            await _dbContext.SaveChangesAsync();

            var users = new long[] { chat.User1Id, chat.User2Id };
            await _mediator.Publish(new RequestResultNotification("PrivateChatDeleted", users, new { ChatOldId = chat.Id }));
        }
    }
}
