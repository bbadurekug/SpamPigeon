using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Application.Notifications;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class CreatePrivateChatMessageCommand : IRequest<long>
    {
        public long PrivateChatId { get; set; }
        public long AuthorId { get; set; }
        public string Content { get; set; }
        public long? ReplyToMessageId { get; set; }
        public List<string> FilesContents { get; set; } // TODO: rename it into FilePaths
    }

    public class CreatePrivateChatMessageCommandValidator : AbstractValidator<CreatePrivateChatMessageCommand>
    {
        public CreatePrivateChatMessageCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.AuthorId)
                .MustAsync(async (authorId, _) => await userContext.IsLoggedUserOrAdmin(authorId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                {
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

                    RuleFor(x => x.ReplyToMessageId)
                        .MustAsync(async (command, id, _) => await dbContext.PrivateChatMessages.AnyAsync(x => x.Id == id && x.PrivateChatId == command.PrivateChatId))
                        .WithMessage("Original message to reply does not exist in destination private chat")
                        .When(x => x.ReplyToMessageId != null);

                    RuleForEach(x => x.FilesContents)
                        .Must(fc => !string.IsNullOrWhiteSpace(fc))
                        .WithMessage("File path cannot be null");
                });
        }
    }

    public class CreatePrivateChatMessageCommandHandler : IRequestHandler<CreatePrivateChatMessageCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;
        private readonly IHttpClientFactory _httpClientFactory;

        public CreatePrivateChatMessageCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator, IHttpClientFactory httpClientFactory)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
            _httpClientFactory = httpClientFactory;
        }

        public async Task<long> Handle(CreatePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = _mapper.Map<PrivateChatMessage>(request);
            message.CreatedAt = DateTime.UtcNow;

            try
            {
                if (request.FilesContents != null && request.FilesContents.Any())
                {
                    var client = _httpClientFactory.CreateClient();
                    message.Files = new List<PrivateChatMessageFile>();

                    foreach (var fileBase64 in request.FilesContents)
                    {
                        var fileName = $"{Guid.NewGuid()}.txt"; // test name

                        var fileBytes = Convert.FromBase64String(fileBase64);
                        using var httpFormContent = new MultipartFormDataContent();

                        using var fileContent = new ByteArrayContent(fileBytes);
                        fileContent.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");
                        httpFormContent.Add(fileContent, "file", fileName);

                        var fileGuid = Guid.NewGuid();
                        var filePath = $"http://localhost:8888/private-chat/{message.PrivateChatId}/user/{message.AuthorId}/{fileGuid}/{fileName}";
                        var seaweedResponse = await client.PostAsync(filePath, httpFormContent);

                        if (!seaweedResponse.IsSuccessStatusCode)
                            throw new Exception("[API LOG] Seaweed create file failed, check docker logs");

                        message.Files.Add(new PrivateChatMessageFile
                        {
                            FilePath = filePath,
                            CreatedAt = DateTime.UtcNow
                        });
                    }
                }
            }
            catch (Exception ex)
            {
                throw new Exception(ex.Message + "\n[API ADDED INFO] check seaweed docker config", ex.InnerException);
            }

            await _dbContext.PrivateChatMessages.AddAsync(message);
            await _dbContext.SaveChangesAsync();

            var chatOwners = await _dbContext.PrivateChats.Where(x => x.Id == message.PrivateChatId)
                .Select(x => new long[] { x.User1Id, x.User2Id })
                .FirstAsync();

            await _mediator.Publish(new RequestResultNotification("PrivateChatMessageCreated", chatOwners, message));
            return message.Id;
        }
    }
}
