using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.PrivateChats;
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
    public class CreatePrivateChatCommand : IRequest<long>
    {
        public long User1Id { get; set; }
        public long User2Id { get; set; }
        public IEnumerable<InitPrivateChatMessageDTO> Messages { get; set; }
    }

    public class CreatePrivateChatCommandValidator : AbstractValidator<CreatePrivateChatCommand>
    {
        public CreatePrivateChatCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext) 
        {
            RuleFor(x => x)
                .MustAsync(async (command, _) => await userContext.IsLoggedUserOrAdmin(command.User1Id, command.User2Id))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                {
                    RuleFor(x => x)
                        .MustAsync(async (command, _) => await dbContext.Friendships.AnyAsync(x => (x.UserId == command.User1Id && x.FriendId == command.User2Id) || (x.UserId == command.User2Id && x.FriendId == command.User1Id))
                            || await dbContext.Nests.AnyAsync(x => x.Members.Any(y => y.UserId == command.User1Id) && x.Members.Any(y => y.UserId == command.User2Id)))
                        .WithMessage("Cannot create chat between users who do not have friendship or any common nest");

                    RuleFor(x => x)
                        .MustAsync(async (command, _) => !await dbContext.PrivateChats.AnyAsync(x => (x.User1Id == command.User1Id && x.User2Id == command.User2Id) || (x.User1Id == command.User2Id && x.User2Id == command.User1Id)))
                        .WithMessage("Private chat just exist between given users");

                    RuleForEach(x => x.Messages)
                        .MustAsync(async (command, message, _) => (message.AuthorId == command.User1Id || message.AuthorId == command.User2Id) && await userContext.IsLoggedUserOrAdmin(message.AuthorId))
                        .WithMessage("Messages must have author as logged user1 or user2");

                    RuleForEach(x => x.Messages)
                        .Must(message => !string.IsNullOrWhiteSpace(message.Content))
                        .WithMessage("Messages must have not empty contents");
                });
        }
    }

    public class CreatePrivateChatCommandHandler : IRequestHandler<CreatePrivateChatCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;

        public CreatePrivateChatCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
        }

        public async Task<long> Handle(CreatePrivateChatCommand request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var chat = _mapper.Map<PrivateChat>(request);
            chat.CreatedAt = now;
            chat.Messages.ForEach(m => m.CreatedAt = now);

            await _dbContext.PrivateChats.AddAsync(chat);
            await _dbContext.SaveChangesAsync();

            var users = new long[] { chat.User1Id, chat.User2Id };
            await _mediator.Publish(new RequestResultNotification("PrivateChatCreated", users, chat));

            return chat.Id;
        }
    }
}
