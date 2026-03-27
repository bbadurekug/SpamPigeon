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
    public class GetNestTextChannelsQuery : IRequest<IEnumerable<NestTextChannelDTO>>
    {
        public long NestId { get; set; }
    }

    public class GetNestTextChannelsQueryValidator : AbstractValidator<GetNestTextChannelsQuery>
    {
        public GetNestTextChannelsQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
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

    public class GetNestTextChannelsQueryHandler : IRequestHandler<GetNestTextChannelsQuery, IEnumerable<NestTextChannelDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetNestTextChannelsQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<NestTextChannelDTO>> Handle(GetNestTextChannelsQuery request, CancellationToken cancellationToken)
        {
            var dbChannels = await _dbContext.NestTextChannels
                .AsNoTracking()
                .Include(x => x.Messages)
                .ThenInclude(x => x.Files)
                .Where(x => x.NestId == request.NestId)
                .ToListAsync();

            foreach (var channel in dbChannels)
            {
                channel.Messages.Sort((a, b) => a.CreatedAt.CompareTo(b.CreatedAt));
            }

            var channels = _mapper.Map<List<NestTextChannelDTO>>(dbChannels);
            return channels;
        }
    }
}
