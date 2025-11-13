using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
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
        public DateTime CreatedAt { get; set; }
        public DateTime? EditedAt { get; set; }
        public long? ReplyToMessageId { get; set; }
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
