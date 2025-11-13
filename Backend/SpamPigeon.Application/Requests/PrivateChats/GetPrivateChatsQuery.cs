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
    public class GetPrivateChatsQuery : IRequest<IEnumerable<PrivateChatDTO>>
    {
        public long? UserId { get; set; }
    }

    public class GetPrivateChatsQueryHandler : IRequestHandler<GetPrivateChatsQuery, IEnumerable<PrivateChatDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetPrivateChatsQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<PrivateChatDTO>> Handle(GetPrivateChatsQuery request, CancellationToken cancellationToken)
        {
            var chats = await _dbContext.PrivateChats
                .Where(x => request.UserId == null || x.User1Id == request.UserId || x.User2Id == request.UserId)
                .Include(x => x.Messages)
                .ToListAsync();

            return _mapper.Map<List<PrivateChatDTO>>(chats);
        }
    }
}
