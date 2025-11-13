using AutoMapper;
using MediatR;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class CreatePrivateChatMessageCommand : IRequest<long>
    {
        public long PrivateChatId { get; set; }
        public long AuthorId { get; set; }
        public string Content { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? EditedAt { get; set; }
        public long? ReplyToMessageId { get; set; }
    }

    public class CreatePrivateChatMessageCommandHandler : IRequestHandler<CreatePrivateChatMessageCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public CreatePrivateChatMessageCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<long> Handle(CreatePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = _mapper.Map<PrivateChatMessage>(request);
            await _dbContext.PrivateChatMessages.AddAsync(message);
            await _dbContext.SaveChangesAsync();
            return message.Id;
        }
    }
}
