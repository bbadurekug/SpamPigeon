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

namespace SpamPigeon.Application.Requests.Nests
{
    public class DeleteNestTextChannelCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeleteNestTextChannelCommandValidator : AbstractValidator<DeleteNestTextChannelCommand>
    {
        public DeleteNestTextChannelCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.Id)
                .CustomAsync(async (channelId, ctx, _) =>
                {
                    var ownerId = await dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == channelId))
                        .Select(x => (long?)x.OwnerId)
                        .FirstOrDefaultAsync();

                    if (ownerId is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(ownerId);
                    if (!authPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class DeleteNestTextChannelCommandHandler : IRequestHandler<DeleteNestTextChannelCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeleteNestTextChannelCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeleteNestTextChannelCommand request, CancellationToken cancellationToken)
        {
            var channel = await _dbContext.NestTextChannels.FindAsync(request.Id);
            
            var nestMembers = await _dbContext.Nests.Where(x => x.Id == channel.NestId)
                .Select(x => x.Members.Select(y => y.UserId).ToArray())
                .FirstAsync();

            var notificationData = new
            {
                ChannelOldId = channel.Id,
                channel.NestId
            };

            _dbContext.NestTextChannels.Remove(channel);
            await _dbContext.SaveChangesAsync();

            await _mediator.Publish(new RequestResultNotification("NestTextChannelDeleted", nestMembers, notificationData));
        }
    }
}
