using AutoMapper;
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
    public class ApproveFriendshipInvitationCommand : IRequest
    {
        public long SenderId { get; set; }
        public long ReceiverId { get; set; }
    }

    public class ApproveFriendshipInvitationCommandValidator : AbstractValidator<ApproveFriendshipInvitationCommand>
    {
        public ApproveFriendshipInvitationCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .MustAsync(async (command, _) => await userContext.IsLoggedUserOrAdmin(command.ReceiverId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                    RuleFor(x => x)
                        .MustAsync(async (command, _) => await dbContext.FriendshipInvitations.AnyAsync(x => x.SenderId == command.SenderId && x.ReceiverId == command.ReceiverId))
                        .WithAccessDeniedMessage()
                );
        }
    }

    public class ApproveFriendshipInvitationCommandHandler : IRequestHandler<ApproveFriendshipInvitationCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public ApproveFriendshipInvitationCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(ApproveFriendshipInvitationCommand request, CancellationToken cancellationToken)
        {
            var newFriendship = new Friendship
            {
                UserId = request.SenderId,
                FriendId = request.ReceiverId,
                CreatedAt = DateTime.UtcNow
            };
            await _dbContext.Friendships.AddAsync(newFriendship);

            var invitation = await _dbContext.FriendshipInvitations.FirstAsync(x => x.SenderId == request.SenderId && x.ReceiverId == request.ReceiverId);
            _dbContext.FriendshipInvitations.Remove(invitation);

            var users = new long[] { newFriendship.UserId, newFriendship.FriendId };
            await _mediator.Publish(new RequestResultNotification("FriendshipInvitationApproved", users, newFriendship));

            await _dbContext.SaveChangesAsync();
        }
    }
}
