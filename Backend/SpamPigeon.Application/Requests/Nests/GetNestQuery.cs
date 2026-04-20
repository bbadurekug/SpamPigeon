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
    public class GetNestQuery : IRequest<NestDTO>
    {
        public long Id { get; set; }
    }

    public class GetNestQueryValidator : AbstractValidator<GetNestQuery>
    {
        public GetNestQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext) 
        {
            RuleFor(x => x)
                .CustomAsync(async (query, ctx, _) =>
                {
                    var membersIds = await dbContext.Nests.Where(x => x.Id == query.Id)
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

    public class GetNestQueryHandler : IRequestHandler<GetNestQuery, NestDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper; 

        public GetNestQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<NestDTO> Handle(GetNestQuery request, CancellationToken cancellationToken)
        {
            var nest = await _dbContext.Nests
                .AsNoTracking()
                .Include(x => x.Members)
                .Include(x => x.TextChannels)
                .Include(x => x.VoiceChannels)
                .FirstAsync(x => x.Id == request.Id);

            var dto = _mapper.Map<NestDTO>(nest);
            var usersIds = dto.Members.Select(x => x.UserId).ToHashSet();
            var users = await _dbContext.Users.Where(x => usersIds.Contains(x.Id)).ToDictionaryAsync(x => x.Id, x => x);

            foreach (var nestUser in dto.Members)
            {
                var user = users[nestUser.UserId];
                nestUser.Nick = user.Nick;
                nestUser.DisplayedName = user.DisplayedName;
                nestUser.LogoPath = user.LogoPath;
            }

            return dto;
        }
    }
}
