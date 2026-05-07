using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.Nests;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Application.Notifications;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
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
        public List<UpdateNestTextChannelMessageFileDTO> Files { get; set; }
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
                    RuleFor(x => x.Content)
                        .NotEmpty()
                        .When(x => x.Files is null || !x.Files.Any());

                    RuleForEach(x => x.Files)
                        .Must(file => file != null)
                        .WithMessage("File cannot be null")
                        .DependentRules(() =>
                        {
                            RuleForEach(x => x.Files)
                                .Must(file => file.Id != null || !string.IsNullOrWhiteSpace(file.FilePath))
                                    .WithMessage("Invalid message file")
                                .MustAsync(async (command, file, _) => file.Id is null || await dbContext.NestTextChannelMessageFiles.AnyAsync(dbFile => dbFile.Id == file.Id && dbFile.MessageId == command.Id))
                                    .WithMessage("File does not exist or access denied");
                        });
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
            var message = await _dbContext.NestTextChannelMessages.Include(x => x.Files).FirstOrDefaultAsync(x => x.Id == request.Id);

            var dbFilesToRemove = message.Files.Where(x => request.Files is null || !request.Files.Any(y => y.Id == x.Id)).ToList();
            var newFiles = request.Files?.Where(x => x.Id is null)?.ToList() ?? new List<UpdateNestTextChannelMessageFileDTO>();

            foreach (var dbFile in dbFilesToRemove)
            {
                message.Files.Remove(dbFile);
                _dbContext.NestTextChannelMessageFiles.Remove(dbFile);
            }

            foreach (var newFileDto in newFiles)
            {
                message.Files.Add(new NestTextChannelMessageFile
                {
                    FilePath = newFileDto.FilePath,
                    CreatedAt = DateTime.UtcNow
                });
            }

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
