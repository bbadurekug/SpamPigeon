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
    public class GetNestVoiceChannelQuery : IRequest<NestVoiceChannelDTO>
    {
        public long Id { get; set; }
    }

    public class GetNestVoiceChannelQueryValidator : AbstractValidator<GetNestVoiceChannelQuery>
    {
        public GetNestVoiceChannelQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.Id)
                .CustomAsync(async (channelId, ctx, _) =>
                {
                    var nestId = await dbContext.NestVoiceChannels.Where(x => x.Id == channelId)
                        .Select(x => (long?)x.NestId)
                        .FirstOrDefaultAsync();

                    if (nestId is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var membersIds = await dbContext.Nests.Where(x => x.Id == nestId)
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

    public class GetNestVoiceChannelQueryHandler : IRequestHandler<GetNestVoiceChannelQuery, NestVoiceChannelDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetNestVoiceChannelQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<NestVoiceChannelDTO> Handle(GetNestVoiceChannelQuery request, CancellationToken cancellationToken)
        {
            var channel = await _dbContext.NestVoiceChannels.AsNoTracking().FirstAsync(x => x.Id == request.Id);
            return _mapper.Map<NestVoiceChannelDTO>(channel);
        }
    }
}
