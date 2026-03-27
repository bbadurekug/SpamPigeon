using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class GetPrivateChatsQuery : IRequest<IEnumerable<PrivateChatDTO>>
    {
        public long? User1Id { get; set; }
        public long? User2Id { get; set; }
    }

    public class GetPrivateChatsQueryValidator : AbstractValidator<GetPrivateChatsQuery>
    {
        public GetPrivateChatsQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .Must(x => !(x.User1Id is null && x.User2Id != null))
                .WithMessage($"Proeprty '{nameof(GetPrivateChatsQuery.User2Id)}' must be provided with '{nameof(GetPrivateChatsQuery.User1Id)}'")
                .DependentRules(() =>
                    RuleFor(x => x)
                        .MustAsync(async (query, _) => await userContext.IsLoggedUserOrAdmin(query.User1Id, query.User2Id))
                        .WithAccessDeniedMessage()
                );
        }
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
            IQueryable<PrivateChat> query = _dbContext.PrivateChats
                .Include(x => x.Messages)
                .ThenInclude(x => x.Files)
                .AsNoTracking();

            if (request.User2Id != null)
            {
                query = query.Where(x => (x.User1Id == request.User1Id && x.User2Id == request.User2Id) || (x.User1Id == request.User2Id && x.User2Id == request.User1Id));
            }
            else if (request.User1Id != null)
            {
                query = query.Where(x => x.User1Id == request.User1Id || x.User2Id == request.User1Id);
            }

            var chats = await query.ToListAsync();
            foreach (var chat in chats) 
            {
                chat.Messages.Sort((a, b) => a.CreatedAt.CompareTo(b.CreatedAt));
            }

            return _mapper.Map<List<PrivateChatDTO>>(chats);
        }
    }
}
