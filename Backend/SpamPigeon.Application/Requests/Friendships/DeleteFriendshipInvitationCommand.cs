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

namespace SpamPigeon.Application.Requests.Friendships
{
    public class DeleteFriendshipInvitationCommand : IRequest
    {
        public long SenderId { get; set; }
        public long ReceiverId { get; set; }
    }

    public class DeleteFriendshipInvitationCommandValidator : AbstractValidator<DeleteFriendshipInvitationCommand>
    {
        public DeleteFriendshipInvitationCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .MustAsync(async (command, _) => await userContext.IsLoggedUserOrAdmin(command.SenderId, command.ReceiverId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                    RuleFor(x => x)
                        .MustAsync(async (command, _) => await dbContext.FriendshipInvitations.AnyAsync(x => x.SenderId == command.SenderId && x.ReceiverId == command.ReceiverId))
                        .WithAccessDeniedMessage()
                );
        }
    }

    public class DeleteFriendshipInvitationCommandHandler : IRequestHandler<DeleteFriendshipInvitationCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeleteFriendshipInvitationCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeleteFriendshipInvitationCommand request, CancellationToken cancellationToken)
        {
            var invitation = await _dbContext.FriendshipInvitations.FirstAsync(x => x.SenderId == request.SenderId && x.ReceiverId == request.ReceiverId);
            _dbContext.FriendshipInvitations.Remove(invitation);
            await _dbContext.SaveChangesAsync();

            var users = new long[] { invitation.SenderId, invitation.ReceiverId };
            var notificationData = new
            {
                invitation.SenderId,
                invitation.ReceiverId
            };
            await _mediator.Publish(new RequestResultNotification("FriendshipInvitationDeleted", users, notificationData));
        }
    }
}
