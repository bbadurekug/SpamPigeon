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

namespace SpamPigeon.Application.Requests.Nests
{
    public class CreateNestTextChannelMessageCommand : IRequest<long>
    {
        public long ChannelId { get; set; }
        public long AuthorId { get; set; }
        public string Content { get; set; }
        public long? ReplyToMessageId { get; set; }
        public List<string> FilePaths { get; set; }
    }

    public class CreateNestTextChannelMessageCommandValidator : AbstractValidator<CreateNestTextChannelMessageCommand>
    {
        public CreateNestTextChannelMessageCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.AuthorId)
                .MustAsync(async (authorId, _) => await userContext.IsLoggedUserOrAdmin(authorId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                {
                    RuleFor(x => x)
                        .CustomAsync(async (command, ctx, _) =>
                        {
                            var membersIds = await dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == command.ChannelId))
                                .Select(x => x.Members.Select(y => (long?)y.UserId).ToArray())
                                .FirstOrDefaultAsync();
                            
                            if (membersIds is null)
                            {
                                ctx.AddFailure("Destination nest text channel does not exist");
                                return;
                            }
                            
                            if (!membersIds.Contains(command.AuthorId))
                                ctx.AddFailure("Author does not belong to destination nest text channel");
                        });

                    RuleFor(x => x.Content)
                        .NotEmpty()
                        .When(x => x.FilePaths is null || !x.FilePaths.Any());

                    RuleFor(x => x.ReplyToMessageId)
                        .MustAsync(async (command, id, _) => await dbContext.NestTextChannelMessages.AnyAsync(x => x.Id == id && x.ChannelId == command.ChannelId))
                        .WithMessage("Original message to reply does not exist in destination nest text channel")
                        .When(x => x.ReplyToMessageId != null);

                    RuleForEach(x => x.FilePaths)
                        .Must(fc => !string.IsNullOrWhiteSpace(fc))
                        .WithMessage("File path cannot be null");
                });
        }
    }

    public class CreateNestTextChannelMessageCommandHandler : IRequestHandler<CreateNestTextChannelMessageCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;

        public CreateNestTextChannelMessageCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
        }

        public async Task<long> Handle(CreateNestTextChannelMessageCommand request, CancellationToken cancellationToken)
        {
            var message = _mapper.Map<NestTextChannelMessage>(request);
            message.CreatedAt = DateTime.UtcNow;

            if (request.FilePaths != null && request.FilePaths.Any())
            {
                message.Files = new List<NestTextChannelMessageFile>();

                foreach (var filePath in request.FilePaths)
                {
                    message.Files.Add(new NestTextChannelMessageFile
                    {
                        FilePath = filePath,
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }

            await _dbContext.NestTextChannelMessages.AddAsync(message);
            await _dbContext.SaveChangesAsync();

            var nestMembers = await _dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == message.ChannelId))
                .Select(x => x.Members.Select(y => y.UserId).ToArray())
                .FirstAsync();

            await _mediator.Publish(new RequestResultNotification("NestUserMessageCreated", nestMembers, message));
            return message.Id;
        }
    }
}
