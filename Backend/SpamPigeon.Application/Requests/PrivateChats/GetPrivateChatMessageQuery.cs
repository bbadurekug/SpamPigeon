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
    public class GetPrivateChatMessageQuery : IRequest<PrivateChatMessageDTO>
    {
        public long Id { get; set; }
    }

    public class GetPrivateChatMessageQueryHandler : IRequestHandler<GetPrivateChatMessageQuery, PrivateChatMessageDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetPrivateChatMessageQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<PrivateChatMessageDTO> Handle(GetPrivateChatMessageQuery request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages.FirstAsync(x => x.Id == request.Id);
            return _mapper.Map<PrivateChatMessageDTO>(message);
        }
    }
}
