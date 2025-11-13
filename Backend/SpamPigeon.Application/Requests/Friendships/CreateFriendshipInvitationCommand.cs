using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Friendships
{
    public class CreateFriendshipInvitationCommand : IRequest
    {
        public long SenderId { get; set; }
        public string ReceiverNick { get; set; }
    }

    public class CreateFriendshipInvitationCommandHandler : IRequestHandler<CreateFriendshipInvitationCommand>
    {
        private readonly IAppDbContext _dbContext;

        public CreateFriendshipInvitationCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(CreateFriendshipInvitationCommand request, CancellationToken cancellationToken)
        {
            var receiverId = await _dbContext.Users.Where(x => x.Nick == request.ReceiverNick).Select(x => x.Id).FirstAsync();
            var invitation = new FriendshipInvitation
            {
                SenderId = request.SenderId,
                ReceiverId = receiverId,
                CreatedAt = DateTime.UtcNow,
            };

            await _dbContext.FriendshipInvitations.AddAsync(invitation);
            await _dbContext.SaveChangesAsync();
        }
    }
}
