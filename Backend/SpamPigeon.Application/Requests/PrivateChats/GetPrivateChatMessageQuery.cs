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
    public class GetPrivateChatMessageQuery : IRequest<PrivateChatMessageDTO>
    {
        public long Id { get; set; }
    }

    public class GetPrivateChatMessageQueryValidator : AbstractValidator<GetPrivateChatMessageQuery>
    {
        public GetPrivateChatMessageQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var usersIds = await dbContext.PrivateChats
                        .Where(x => x.Messages.Any(y => y.Id == command.Id))
                        .Select(x => new { x.User1Id, x.User2Id })
                        .FirstOrDefaultAsync();

                    if (usersIds is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var loggedUserId = userContext.UserId;
                    var authorizationPassed = usersIds.User1Id == loggedUserId || usersIds.User2Id == loggedUserId || await userContext.IsAdminLogged();

                    if (!authorizationPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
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
            var message = await _dbContext.PrivateChatMessages.AsNoTracking().FirstAsync(x => x.Id == request.Id);
            return _mapper.Map<PrivateChatMessageDTO>(message);
        }
    }
}
