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
    public class GetPrivateChatMessagesQuery : IRequest<IEnumerable<PrivateChatMessageDTO>>
    {
        public long? UserId { get; set; }
        public long? PrivateChatId { get; set; }
    }

    public class GetPrivateChatMessagesQueryValidator : AbstractValidator<GetPrivateChatMessagesQuery>
    {
        public GetPrivateChatMessagesQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (query, ctx, _) =>
                {
                    var authorizationPassed = false;

                    if (query.PrivateChatId is null)
                    {
                        authorizationPassed = await userContext.IsLoggedUserOrAdmin(query.UserId);
                    }
                    else
                    {
                        var isChatExist = await dbContext.PrivateChats.AnyAsync(x => x.Id == query.PrivateChatId);
                        if (!isChatExist)
                            return; // query returns empty collection when filters are ids which are not related to existing entities so validation should pass in this case

                        var isLoggedUserMemberOfChat = await dbContext.PrivateChats.AnyAsync(x => x.Id == query.PrivateChatId && (x.User1Id == userContext.UserId || x.User2Id == userContext.UserId));
                        authorizationPassed = isLoggedUserMemberOfChat || await userContext.IsAdminLogged();
                    }

                    if (!authorizationPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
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
                .Include(x => x.Files)
                .Where(x => (request.UserId == null || x.AuthorId == request.UserId) && (request.PrivateChatId == null || x.PrivateChatId == request.PrivateChatId))
                .OrderBy(x => x.CreatedAt)
                .ToListAsync();

            return _mapper.Map<List<PrivateChatMessageDTO>>(messages);
        }
    }
}
