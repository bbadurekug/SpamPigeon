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
    public class DeleteNestVoiceChannelCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeleteNestVoiceChannelCommandValidator : AbstractValidator<DeleteNestVoiceChannelCommand>
    {
        public DeleteNestVoiceChannelCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.Id)
                .CustomAsync(async (channelId, ctx, _) =>
                {
                    var ownerId = await dbContext.Nests.Where(x => x.VoiceChannels.Any(y => y.Id == channelId))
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

    public class DeleteNestVoiceChannelCommandHandler : IRequestHandler<DeleteNestVoiceChannelCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeleteNestVoiceChannelCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeleteNestVoiceChannelCommand request, CancellationToken cancellationToken)
        {
            var channel = await _dbContext.NestVoiceChannels.FindAsync(request.Id);

            var nestMembers = await _dbContext.Nests.Where(x => x.Id == channel.NestId)
                .Select(x => x.Members.Select(y => y.UserId).ToArray())
                .FirstAsync();

            _dbContext.NestVoiceChannels.Remove(channel);
            await _dbContext.SaveChangesAsync();

            await _mediator.Publish(new RequestResultNotification("NestVoiceChannelDeleted", nestMembers, new { ChannelOldId = channel.Id }));
        }
    }
}
