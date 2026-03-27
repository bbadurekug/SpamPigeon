using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class GetPrivateChatQuery : IRequest<PrivateChatDTO>
    {
        public long Id { get; set; }
    }

    public class GetPrivateChatQueryValidator : AbstractValidator<GetPrivateChatQuery>
    {
        public GetPrivateChatQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext) 
        {
            RuleFor(x => x.Id)
                .MustAsync(async (id, _) => await dbContext.PrivateChats.AnyAsync(x => x.Id == id))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                    RuleFor(x => x.Id)
                        .MustAsync(async (chatId, _) => await dbContext.PrivateChats.AnyAsync(x => x.Id == chatId && (x.User1Id == userContext.UserId || x.User2Id == userContext.UserId)) ||
                            await userContext.IsAdminLogged())
                        .WithAccessDeniedMessage()
                );
        }
    }

    public class GetPrivateChatQueryHandler : IRequestHandler<GetPrivateChatQuery, PrivateChatDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetPrivateChatQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<PrivateChatDTO> Handle(GetPrivateChatQuery request, CancellationToken cancellationToken)
        {
            var chat = await _dbContext.PrivateChats
                .AsNoTracking()
                .Include(x => x.Messages)
                .ThenInclude(x => x.Files)
                .FirstAsync(x => x.Id == request.Id);

            chat.Messages.Sort((a, b) => a.CreatedAt.CompareTo(b.CreatedAt));
            return _mapper.Map<PrivateChatDTO>(chat);
        }
    }
}
