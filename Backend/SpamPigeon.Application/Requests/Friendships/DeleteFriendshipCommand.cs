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

namespace SpamPigeon.Application.Requests.Friendships
{
    public class DeleteFriendshipCommand : IRequest
    {
        public long UserId { get; set; }
        public long FriendId { get; set; }
    }

    public class DeleteFriendshipCommandValidator : AbstractValidator<DeleteFriendshipCommand>
    {
        public DeleteFriendshipCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .MustAsync(async (command, _) => await userContext.IsLoggedUserOrAdmin(command.UserId, command.FriendId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                    RuleFor(x => x)
                        .MustAsync(async (command, _) => await dbContext.Friendships.AnyAsync(x =>
                            (x.UserId == command.UserId && x.FriendId == command.FriendId) || (x.UserId == command.FriendId && x.FriendId == command.UserId)))
                        .WithAccessDeniedMessage()
                );
        }
    }

    public class DeleteFriendshipCommandHandler : IRequestHandler<DeleteFriendshipCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeleteFriendshipCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeleteFriendshipCommand request, CancellationToken cancellationToken)
        {
            var friendship = await _dbContext.Friendships.FirstAsync(x => (x.UserId == request.UserId && x.FriendId == request.FriendId) || (x.UserId == request.FriendId && x.FriendId == request.UserId));
            _dbContext.Friendships.Remove(friendship);
            await _dbContext.SaveChangesAsync();

            var users = new long[] { friendship.UserId, friendship.FriendId };
            var notificationData = new
            {
                friendship.UserId,
                friendship.FriendId
            };
            await _mediator.Publish(new RequestResultNotification("FriendshipDeleted", users, notificationData));
        }
    }
}
