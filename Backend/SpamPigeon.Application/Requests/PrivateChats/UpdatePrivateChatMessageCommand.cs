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

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class UpdatePrivateChatMessageCommand : IRequest
    {
        public long Id { get; set; }
        public string Content { get; set; }
        public long? ReplyToMessageId { get; set; }
    }

    public class UpdatePrivateChatMessageCommandValidator : AbstractValidator<UpdatePrivateChatMessageCommand>
    {
        public UpdatePrivateChatMessageCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var messagePreview = await dbContext.PrivateChatMessages.Where(x => x.Id == command.Id)
                        .Select(x => new
                        {
                            x.AuthorId,
                            x.PrivateChatId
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

                    var chatOwners = await dbContext.PrivateChats
                        .Where(x => x.Id == messagePreview.PrivateChatId)
                        .Select(x => new { x.User1Id, x.User2Id })
                        .FirstOrDefaultAsync();

                    if (chatOwners is null)
                    {
                        ctx.AddFailure("Destination private chat does not exist");
                        return;
                    }

                    if (chatOwners.User1Id != messagePreview.AuthorId && chatOwners.User2Id != messagePreview.AuthorId)
                        ctx.AddFailure("Author does not belong to destination private chat");

                    if (command.ReplyToMessageId != null)
                    {
                        if (command.Id == command.ReplyToMessageId)
                        {
                            ctx.AddFailure($"'{nameof(UpdatePrivateChatMessageCommand.ReplyToMessageId)}' cannot be the same as '{nameof(UpdatePrivateChatMessageCommand.Id)}'");
                            return;
                        }

                        var isParentMessageExist = await dbContext.PrivateChatMessages.AnyAsync(x => x.Id == command.ReplyToMessageId && x.PrivateChatId == messagePreview.PrivateChatId);
                        if (!isParentMessageExist)
                            ctx.AddFailure("Original message to reply does not exist in destination private chat");
                    }
                })
                .DependentRules(() =>
                {
                    RuleFor(x => x.Content).NotEmpty();
                });
        }
    }

    public class UpdatePrivateChatMessageCommandHandler : IRequestHandler<UpdatePrivateChatMessageCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;

        public UpdatePrivateChatMessageCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
        }

        public async Task Handle(UpdatePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages.FindAsync(request.Id);
            
            _mapper.Map(request, message);
            message.EditedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            var chatOwners = await _dbContext.PrivateChats.Where(x => x.Id == message.PrivateChatId)
                .Select(x => new long[] { x.User1Id, x.User2Id })
                .FirstAsync();

            await _mediator.Publish(new RequestResultNotification("PrivateChatMessageUpdated", chatOwners, message));
        }
    }
}
