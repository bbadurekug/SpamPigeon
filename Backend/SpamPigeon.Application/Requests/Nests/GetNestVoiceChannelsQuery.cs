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
    public class GetNestVoiceChannelsQuery : IRequest<IEnumerable<NestVoiceChannelDTO>>
    {
        public long NestId { get; set; }
    }

    public class GetNestVoiceChannelsQueryValidator : AbstractValidator<GetNestVoiceChannelsQuery>
    {
        public GetNestVoiceChannelsQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (query, ctx, _) =>
                {
                    var membersIds = await dbContext.Nests.Where(x => x.Id == query.NestId)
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

    public class GetNestVoiceChannelsQueryHandler : IRequestHandler<GetNestVoiceChannelsQuery, IEnumerable<NestVoiceChannelDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetNestVoiceChannelsQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<NestVoiceChannelDTO>> Handle(GetNestVoiceChannelsQuery request, CancellationToken cancellationToken)
        {
            var dbChannels = await _dbContext.NestVoiceChannels
                .AsNoTracking()
                .Where(x => x.NestId == request.NestId)
                .ToListAsync();

            var channels = _mapper.Map<List<NestVoiceChannelDTO>>(dbChannels);
            return channels;
        }
    }
}
