using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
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
        public long PrivateChatId { get; set; }
        public long AuthorId { get; set; }
        public string Content { get; set; }
        public DateTime? EditedAt { get; set; }
        public long? ReplyToMessageId { get; set; }
    }

    public class UpdatePrivateChatMessageCommandValidator : AbstractValidator<UpdatePrivateChatMessageCommand>
    {
        public UpdatePrivateChatMessageCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.AuthorId)
                .MustAsync(async (authorId, _) => await userContext.IsLoggedUserOrAdmin(authorId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                {
                    RuleFor(x => x.Id)
                        .MustAsync(async (id, _) => await dbContext.PrivateChatMessages.AnyAsync(x => x.Id == id))
                        .WithAccessDeniedMessage();

                    RuleFor(x => x).CustomAsync(async (command, ctx, _) =>
                    {
                        var chatOwners = await dbContext.PrivateChats
                            .Where(x => x.Id == command.PrivateChatId)
                            .Select(x => new { x.User1Id, x.User2Id })
                            .FirstOrDefaultAsync();

                        if (chatOwners is null)
                        {
                            ctx.AddFailure("Destination private chat does not exist");
                            return;
                        }

                        if (chatOwners.User1Id != command.AuthorId && chatOwners.User2Id != command.AuthorId)
                            ctx.AddFailure("Author does not belong to destination private chat");
                    });

                    RuleFor(x => x.Content).NotEmpty();

                    RuleFor(x => x.EditedAt)
                        .LessThanOrEqualTo(DateTime.UtcNow)
                        .WithMessage("Message cannot be edited in the future")
                        .When(x => x.EditedAt != null);

                    RuleFor(x => x.ReplyToMessageId)
                        .NotEqual(x => x.Id)
                        .WithMessage($"'{nameof(UpdatePrivateChatMessageCommand.ReplyToMessageId)}' cannot be the same as '{nameof(UpdatePrivateChatMessageCommand.Id)}'");

                    RuleFor(x => x.ReplyToMessageId)
                        .MustAsync(async (command, id, _) => await dbContext.PrivateChatMessages.AnyAsync(x => x.Id == id && x.PrivateChatId == command.PrivateChatId))
                        .WithMessage("Original message to reply does not exist in destination private chat")
                        .When(x => x.ReplyToMessageId != null);
                });
        }
    }

    public class UpdatePrivateChatMessageCommandHandler : IRequestHandler<UpdatePrivateChatMessageCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public UpdatePrivateChatMessageCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task Handle(UpdatePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages.FindAsync(request.Id);
            _mapper.Map(request, message);
            await _dbContext.SaveChangesAsync();
        }
    }
}
