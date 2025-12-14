using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class GetPrivateChatMessagesQuery : IRequest<IEnumerable<PrivateChatMessageDTO>>
    {
        public long? UserId { get; set; }
        public long? PrivateChatId { get; set; }
    }

    public class GetPrivateChatMessagesQueryHandler : IRequestHandler<GetPrivateChatMessagesQuery, IEnumerable<PrivateChatMessageDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetPrivateChatMessagesQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<PrivateChatMessageDTO>> Handle(GetPrivateChatMessagesQuery request, CancellationToken cancellationToken)
        {
            var messages = await _dbContext.PrivateChatMessages
                .AsNoTracking()
                .Where(x => (request.UserId == null || x.AuthorId == request.UserId) && (request.PrivateChatId == null || x.PrivateChatId == request.PrivateChatId))
                .ToListAsync();

            return _mapper.Map<List<PrivateChatMessageDTO>>(messages);
        }
    }
}
