using AutoMapper;
using MediatR;
using SpamPigeon.Database;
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
        public long ChannelId { get; set; }
        public long AuthorId { get; set; }
        public string Content { get; set; }
        public DateTime? EditedAt { get; set; }
        public long? ReplyToMessageId { get; set; }
    }

    // TODO: Add validation and authorization
    public class UpdateNestTextChannelMessageCommandHandler : IRequestHandler<UpdateNestTextChannelMessageCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public UpdateNestTextChannelMessageCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task Handle(UpdateNestTextChannelMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.NestTextChannelMessages.FindAsync(request.Id);
            _mapper.Map(request, message);
            await _dbContext.SaveChangesAsync();
        }
    }
}
