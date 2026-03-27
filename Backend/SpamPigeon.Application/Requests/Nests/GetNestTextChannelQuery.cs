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
    public class GetNestTextChannelQuery : IRequest<NestTextChannelDTO>
    {
        public long Id { get; set; }
    }

    public class GetNestTextChannelQueryValidator : AbstractValidator<GetNestTextChannelQuery>
    {
        public GetNestTextChannelQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.Id)
                .CustomAsync(async (channelId, ctx, _) =>
                {
                    var nestId = await dbContext.NestTextChannels.Where(x => x.Id == channelId)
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

    public class GetNestTextChannelQueryHandler : IRequestHandler<GetNestTextChannelQuery, NestTextChannelDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetNestTextChannelQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<NestTextChannelDTO> Handle(GetNestTextChannelQuery request, CancellationToken cancellationToken)
        {
            var channel = await _dbContext.NestTextChannels
                .AsNoTracking()
                .Include(x => x.Messages)
                .ThenInclude(x => x.Files)
                .FirstAsync(x => x.Id == request.Id);

            channel.Messages.Sort((a, b) => a.CreatedAt.CompareTo(b.CreatedAt));
            return _mapper.Map<NestTextChannelDTO>(channel);
        }
    }
}
