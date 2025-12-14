using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.DTOs.Friendships;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Friendships
{
    public class GetFriendshipInvitationsQuery : IRequest<IEnumerable<FriendshipInvitationDTO>>
    {
        public long? SenderId { get; set; }
        public long? ReceiverId { get; set; }
    }

    public class GetFriendshipInvitationsQueryHandler : IRequestHandler<GetFriendshipInvitationsQuery, IEnumerable<FriendshipInvitationDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetFriendshipInvitationsQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<FriendshipInvitationDTO>> Handle(GetFriendshipInvitationsQuery request, CancellationToken cancellationToken)
        {
            var friendshipInvitations = await _dbContext.FriendshipInvitations
                .AsNoTracking()
                .Where(x => (request.SenderId == null || x.SenderId == request.SenderId) && (request.ReceiverId == null || x.ReceiverId == request.ReceiverId))
                .ToListAsync();

            return _mapper.Map<List<FriendshipInvitationDTO>>(friendshipInvitations);
        }
    }
}
