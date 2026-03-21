using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.Friendships;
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
    public class CreateFriendshipInvitationCommand : IRequest<FriendshipInvitationDTO>
    {
        public long SenderId { get; set; }
        public string ReceiverNick { get; set; }
    }

    public class CreateFriendshipInvitationCommandValidator : AbstractValidator<CreateFriendshipInvitationCommand>
    {
        public CreateFriendshipInvitationCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x).CustomAsync(async (command, ctx, _) =>
            {
                var isSenderExist = await dbContext.Users.AnyAsync(x => x.Id == command.SenderId);
                if (!isSenderExist)
                    ctx.AddFailure("Not found user (sender) with given id");

                var receiverId = await dbContext.Users.Where(x => x.Nick == command.ReceiverNick).Select(x => (long?)x.Id).FirstOrDefaultAsync();
                if (receiverId is null)
                {
                    ctx.AddFailure("Not found user (receiver) with given nick");
                    return;
                }

                if (command.SenderId == receiverId)
                {
                    ctx.AddFailure("Receiver cannot be sender");
                    return;
                }

                var authorizationPassed = await userContext.IsLoggedUserOrAdmin(command.SenderId);
                if (!authorizationPassed)
                {
                    ctx.AddAccessDeniedFailure();
                    return;
                }

                var isInvitationExist = await dbContext.FriendshipInvitations.AnyAsync(x => (x.SenderId == command.SenderId && x.ReceiverId == receiverId) || (x.SenderId == receiverId && x.ReceiverId == command.SenderId));
                if (isInvitationExist)
                {
                    ctx.AddFailure("Invitation just exist");
                    return;
                }

                var isFriendshipExist = await dbContext.Friendships.AnyAsync(x => (x.UserId == command.SenderId && x.FriendId == receiverId) || (x.UserId == receiverId && x.FriendId == command.SenderId));
                if (isFriendshipExist)
                    ctx.AddFailure("Friendship just exist");
            });
        }
    }

    public class CreateFriendshipInvitationCommandHandler : IRequestHandler<CreateFriendshipInvitationCommand, FriendshipInvitationDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;

        public CreateFriendshipInvitationCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
        }

        public async Task<FriendshipInvitationDTO> Handle(CreateFriendshipInvitationCommand request, CancellationToken cancellationToken)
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

            var users = new long[] { invitation.SenderId, invitation.ReceiverId };
            await _mediator.Publish(new RequestResultNotification("FriendshipInvitationCreated", users, invitation));

            return _mapper.Map<FriendshipInvitationDTO>(invitation);
        }
    }
}
