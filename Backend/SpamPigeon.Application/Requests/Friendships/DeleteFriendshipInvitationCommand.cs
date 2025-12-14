using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Database;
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
        public DeleteFriendshipInvitationCommandValidator(IAppDbContext dbContext)
        {
            RuleFor(x => x)
                .MustAsync(async (command, _) => await dbContext.FriendshipInvitations.AnyAsync(x => x.SenderId == command.SenderId && x.ReceiverId == command.ReceiverId))
                .WithMessage("Invitation from sender to receiver does not exist");
        }
    }

    public class DeleteFriendshipInvitationCommandHandler : IRequestHandler<DeleteFriendshipInvitationCommand>
    {
        private readonly IAppDbContext _dbContext;

        public DeleteFriendshipInvitationCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(DeleteFriendshipInvitationCommand request, CancellationToken cancellationToken)
        {
            var invitation = await _dbContext.FriendshipInvitations.FirstAsync(x => x.SenderId == request.SenderId && x.ReceiverId == request.ReceiverId);
            _dbContext.FriendshipInvitations.Remove(invitation);
            await _dbContext.SaveChangesAsync();
        }
    }
}
