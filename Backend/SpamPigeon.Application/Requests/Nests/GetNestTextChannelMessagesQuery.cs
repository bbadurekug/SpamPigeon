using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.Nests;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class GetNestTextChannelMessagesQuery : IRequest<IEnumerable<NestTextChannelMessageDTO>>
    {
        public long ChannelId { get; set; }
    }

    public class GetNestTextChannelMessagesQueryValidator : AbstractValidator<GetNestTextChannelMessagesQuery>
    {
        public GetNestTextChannelMessagesQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.ChannelId)
                .CustomAsync(async (channelId, ctx, _) =>
                {
                    var membersIds = await dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == channelId))
                        .Select(x => x.Members.Select(y => (long?)y.UserId).ToArray())
                        .FirstOrDefaultAsync();

                    if (membersIds is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(membersIds);
                    if (!authPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class GetNestTextChannelMessagesQueryHandler : IRequestHandler<GetNestTextChannelMessagesQuery, IEnumerable<NestTextChannelMessageDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetNestTextChannelMessagesQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<NestTextChannelMessageDTO>> Handle(GetNestTextChannelMessagesQuery request, CancellationToken cancellationToken)
        {
            var messages = await _dbContext.NestTextChannelMessages
                .AsNoTracking()
                .Include(x => x.Files)
                .Where(x => x.ChannelId == request.ChannelId)
                .OrderBy(x => x.CreatedAt)
                .ToListAsync();

            return _mapper.Map<List<NestTextChannelMessageDTO>>(messages);
        }
    }
}
