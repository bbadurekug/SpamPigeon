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
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class UpdatePrivateChatMessageCommand : IRequest
    {
        public long Id { get; set; }
        public string Content { get; set; }
        public long? ReplyToMessageId { get; set; }
        public List<UpdatePrivateChatMessageFileDto> Files { get; set; }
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

                    RuleForEach(x => x.Files)
                        .Must(file => file != null)
                        .WithMessage("File cannot be null")
                        .DependentRules(() =>
                        {
                            RuleForEach(x => x.Files)
                                .Must(file => file.Id != null || !string.IsNullOrWhiteSpace(file.FileData))
                                    .WithMessage("Invalid message file")
                                .MustAsync(async (command, file, _) => file.Id is null || await dbContext.PrivateChatMessageFiles.AnyAsync(dbFile => dbFile.Id == file.Id && dbFile.MessageId == command.Id))
                                    .WithMessage("File does not exist or access denied");
                        });
                });
        }
    }

    public class UpdatePrivateChatMessageCommandHandler : IRequestHandler<UpdatePrivateChatMessageCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;
        private readonly IHttpClientFactory _httpClientFactory;

        public UpdatePrivateChatMessageCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator, IHttpClientFactory httpClientFactory)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
            _httpClientFactory = httpClientFactory;
        }

        public async Task Handle(UpdatePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages.Include(x => x.Files).FirstOrDefaultAsync(x => x.Id == request.Id);

            var newFiles = request.Files?.Where(x => x.Id is null)?.ToList() ?? new List<UpdatePrivateChatMessageFileDto>();
            var dbFilesToRemove = message.Files.Where(x => request.Files is null || !request.Files.Any(y => y.Id == x.Id)).ToList();
            //var dbFilesToUpdate = message.Files.Where(x => request.Files != null && request.Files.Any(y => y.Id == x.Id)).ToList();

            var client = _httpClientFactory.CreateClient();

            try
            {
                foreach (var newFileDto in newFiles)
                {
                    var fileName = $"{Guid.NewGuid()}.txt"; // test name
                    var fileBytes = Convert.FromBase64String(newFileDto.FileData);

                    using var fileContent = new ByteArrayContent(fileBytes);
                    fileContent.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");

                    using var httpFormContent = new MultipartFormDataContent();
                    httpFormContent.Add(fileContent, "file", fileName);

                    var fileGuid = Guid.NewGuid();
                    var filePath = $"http://localhost:8888/private-chat/{message.PrivateChatId}/user/{message.AuthorId}/{fileGuid}/{fileName}";

                    var seaweedResponse = await client.PostAsync(filePath, httpFormContent);

                    if (!seaweedResponse.IsSuccessStatusCode)
                        throw new Exception("[API LOG] Seaweed create file failed");

                    message.Files.Add(new PrivateChatMessageFile
                    {
                        FilePath = filePath,
                        CreatedAt = DateTime.UtcNow
                    });
                }

                foreach (var dbFile in dbFilesToRemove)
                {
                    var seaweedResponse = await client.DeleteAsync(dbFile.FilePath);

                    if (!seaweedResponse.IsSuccessStatusCode)
                        throw new Exception("[API LOG] Seaweed delete file failed");

                    message.Files.Remove(dbFile);
                    _dbContext.PrivateChatMessageFiles.Remove(dbFile);
                }
            }
            catch (Exception ex) 
            {
                throw new Exception(ex.Message + "\n[API ADDED INFO] check seaweed docker config", ex.InnerException);
            }

            //foreach (var dbFileToUpdate in dbFilesToUpdate)
            //{
            //    try
            //    {
            //        var updateFileDto = request.Files.First(x => x.Id == dbFileToUpdate.Id);

            //        var fileBytes = Convert.FromBase64String(updateFileDto.FileData);
            //        using var fileContent = new ByteArrayContent(fileBytes);
            //        fileContent.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");

            //        HttpResponseMessage updateFileResponse = null;

            //        if (dbFileToUpdate.FilePath == updateFileDto.FilePath)
            //        {
            //            updateFileResponse = await client.PutAsync(dbFileToUpdate.FilePath, fileContent);
            //        }
            //        else
            //        {
            //            var removeResponse = await client.DeleteAsync(dbFileToUpdate.FilePath);
            //            if (!removeResponse.IsSuccessStatusCode)
            //                throw new Exception("[API LOG] Seaweed remove/update file failed, check docker logs");

            //            var fileGuid = Guid.NewGuid();
            //            var newFilePath = $"http://localhost:8888/private-chat/{message.PrivateChatId}/user/{message.AuthorId}/{fileGuid}/{updateFileDto.FileName}";
            //            using var httpFormContent = new MultipartFormDataContent();
            //            var fileName = $"{Guid.NewGuid()}.txt"; // test name
            //            httpFormContent.Add(fileContent, "file", fileName);
            //            updateFileResponse = await client.PostAsync(newFilePath, httpFormContent);

            //            dbFileToUpdate.FilePath = newFilePath;
            //        }

            //        if (!updateFileResponse.IsSuccessStatusCode)
            //            throw new Exception("[API LOG] Seaweed update file failed, check docker logs");

            //        //dbFileToUpdate.EditedAt = DateTime.UtcNow;
            //    }
            //    catch (Exception ex) 
            //    {
            //        throw new Exception(ex.Message + "\n[API ADDED INFO] check seaweed docker config", ex.InnerException);
            //    }
            //}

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
