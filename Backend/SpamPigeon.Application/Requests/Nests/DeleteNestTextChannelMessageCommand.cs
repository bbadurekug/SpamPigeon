using MediatR;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class DeleteNestTextChannelMessageCommand : IRequest
    {
        public long Id { get; set; }
    }

    // TODO: Add validation and authorization
    public class DeleteNestTextChannelMessageCommandHandler : IRequestHandler<DeleteNestTextChannelMessageCommand>
    {
        private readonly IAppDbContext _dbContext;

        public DeleteNestTextChannelMessageCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(DeleteNestTextChannelMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.NestTextChannelMessages.FindAsync(request.Id);
            _dbContext.NestTextChannelMessages.Remove(message);
            await _dbContext.SaveChangesAsync();
        }
    }
}
