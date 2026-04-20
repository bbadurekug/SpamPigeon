using AutoMapper;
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
    public class UpdateNestVoiceChannelCommand : IRequest
    {
        public long Id { get; set; }
        public string Name { get; set; }
    }

    public class UpdateNestVoiceChannelCommandValidator : AbstractValidator<UpdateNestVoiceChannelCommand>
    {
        public UpdateNestVoiceChannelCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var nestPreview = await dbContext.Nests.Where(x => x.VoiceChannels.Any(y => y.Id == command.Id))
                        .Select(x => new
                        {
                            x.OwnerId,
                            ChannelsNames = x.VoiceChannels.Select(y => y.Name).ToArray(),
                            UpdatedChannelCurrentName = x.VoiceChannels.Where(y => y.Id == command.Id).Select(y => y.Name).FirstOrDefault(),
                        })
                        .FirstOrDefaultAsync();

                    if (nestPreview is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(nestPreview.OwnerId);
                    if (!authPassed)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    if (string.IsNullOrWhiteSpace(command.Name))
                    {
                        ctx.AddFailure("Name cannot be empty");
                        return;
                    }

                    if (command.Name != nestPreview.UpdatedChannelCurrentName && nestPreview.ChannelsNames.Contains(command.Name))
                        ctx.AddFailure("Nest just has voice channel with provided name");
                });
        }
    }

    public class UpdateNestVoiceChannelCommandHandler : IRequestHandler<UpdateNestVoiceChannelCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;

        public UpdateNestVoiceChannelCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
        }

        public async Task Handle(UpdateNestVoiceChannelCommand request, CancellationToken cancellationToken)
        {
            var channel = await _dbContext.NestVoiceChannels.FindAsync(request.Id);
            _mapper.Map(request, channel);
            await _dbContext.SaveChangesAsync();

            var nestMembers = await _dbContext.Nests.Where(x => x.Id == channel.NestId)
                .Select(x => x.Members.Select(y => y.UserId).ToArray())
                .FirstAsync();

            var notificationData = new
            {
                ChannelId = channel.Id,
                channel.NestId,
                channel.Name
            };
            await _mediator.Publish(new RequestResultNotification("NestVoiceChannelUpdated", nestMembers, notificationData));
        }
    }
}
