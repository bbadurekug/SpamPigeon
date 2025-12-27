using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.Friendships;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory.Database;

namespace SpamPigeon.Application.Requests.Friendships
{
    public class GetFriendshipsQuery : IRequest<IEnumerable<FriendshipDTO>>
    {
        public long? UserId { get; set; }
        public long? FriendId { get; set; }
    }

    public class GetFriendshipsQueryValidator : AbstractValidator<GetFriendshipsQuery>
    {
        public GetFriendshipsQueryValidator(IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .Must(x => !(x.UserId is null && x.FriendId != null))
                .WithMessage($"Property '{nameof(GetFriendshipsQuery.FriendId)}' must be provided with '{nameof(GetFriendshipsQuery.UserId)}'")
                .DependentRules(() =>
                    RuleFor(x => x)
                        .MustAsync(async (command, _) => await userContext.IsLoggedUserOrAdmin(command.UserId, command.FriendId))
                        .WithAccessDeniedMessage()
                );
        }
    }

    public class GetFriendshipsQueryHandler : IRequestHandler<GetFriendshipsQuery, IEnumerable<FriendshipDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetFriendshipsQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<FriendshipDTO>> Handle(GetFriendshipsQuery request, CancellationToken cancellationToken)
        {
            IQueryable<Friendship> query = _dbContext.Friendships.AsNoTracking();

            if (request.FriendId != null)
            {
                query = query.Where(x => (x.UserId == request.UserId && x.FriendId == request.FriendId) || (x.UserId == request.FriendId && x.FriendId == request.UserId));
            }
            else if (request.UserId != null)
            {
                query = query.Where(x => x.UserId == request.UserId || x.FriendId == request.UserId);
            }

            var friendships = await query.ToListAsync();
            return _mapper.Map<List<FriendshipDTO>>(friendships);
        }
    }
}
