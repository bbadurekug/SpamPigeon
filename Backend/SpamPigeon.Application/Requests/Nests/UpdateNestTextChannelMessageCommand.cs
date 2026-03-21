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
    public class UpdateNestTextChannelMessageCommand : IRequest
    {
        public long Id { get; set; }
        public string Content { get; set; }
        public long? ReplyToMessageId { get; set; }
    }

    public class UpdateNestTextChannelMessageCommandValidator : AbstractValidator<UpdateNestTextChannelMessageCommand>
    {
        public UpdateNestTextChannelMessageCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var messagePreview = await dbContext.NestTextChannelMessages.Where(x => x.Id == command.Id)
                        .Select(x => new
                        {
                            x.AuthorId,
                            x.ChannelId
                        })
                        .FirstOrDefaultAsync();

                    if (messagePreview is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(messagePreview.AuthorId);
                    if (!authPassed)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var membersIds = await dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == messagePreview.ChannelId))
                        .Select(x => x.Members.Select(y => (long?)y.UserId).ToArray())
                        .FirstOrDefaultAsync();

                    if (membersIds is null)
                    {
                        ctx.AddFailure("Destination nest text channel does not exist");
                        return;
                    }

                    if (!membersIds.Contains(messagePreview.AuthorId))
                        ctx.AddFailure("Author does not belong to destination nest text channel");

                    if (command.ReplyToMessageId != null)
                    {
                        if (command.Id == command.ReplyToMessageId)
                        {
                            ctx.AddFailure($"'{nameof(UpdateNestTextChannelMessageCommand.ReplyToMessageId)}' cannot be the same as '{nameof(UpdateNestTextChannelMessageCommand.Id)}'");
                            return;
                        }

                        var isParentMessageExist = await dbContext.NestTextChannelMessages.AnyAsync(x => x.Id == command.ReplyToMessageId && x.ChannelId == messagePreview.ChannelId);
                        if (!isParentMessageExist)
                            ctx.AddFailure("Original message to reply does not exist in destination nest text channel");
                    }
                })
                .DependentRules(() =>
                {
                    RuleFor(x => x.Content).NotEmpty();
                });
        }
    }

    public class UpdateNestTextChannelMessageCommandHandler : IRequestHandler<UpdateNestTextChannelMessageCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;

        public UpdateNestTextChannelMessageCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
        }

        public async Task Handle(UpdateNestTextChannelMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.NestTextChannelMessages.FindAsync(request.Id);

            _mapper.Map(request, message);
            message.EditedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            var nestMembers = await _dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == message.ChannelId))
                .Select(x => x.Members.Select(y => y.UserId).ToArray())
                .FirstAsync();

            await _mediator.Publish(new RequestResultNotification("NestUserMessageUpdated", nestMembers, message));
        }
    }
}
