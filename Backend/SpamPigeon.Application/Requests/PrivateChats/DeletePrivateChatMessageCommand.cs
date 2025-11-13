using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class DeletePrivateChatMessageCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeletePrivateChatMessageCommandHandler : IRequestHandler<DeletePrivateChatMessageCommand>
    {
        private readonly IAppDbContext _dbContext;

        public DeletePrivateChatMessageCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(DeletePrivateChatMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages.FindAsync(request.Id);
            _dbContext.PrivateChatMessages.Remove(message);
            await _dbContext.SaveChangesAsync();
        }
    }
}
