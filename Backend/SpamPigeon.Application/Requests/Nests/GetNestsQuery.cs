using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.Nests;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class GetNestsQuery : IRequest<IEnumerable<NestPreviewDTO>>
    {
        public long? OwnerId { get; set; }
        public long? MemberId { get; set; }
    }

    public class GetNestsQueryValidator : AbstractValidator<GetNestsQuery>
    {
        public GetNestsQueryValidator(IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .MustAsync(async (query, _) => await userContext.IsLoggedUserOrAdmin(query.OwnerId, query.MemberId))
                .WithAccessDeniedMessage();
        }
    }

    public class GetNestsQueryHandler : IRequestHandler<GetNestsQuery, IEnumerable<NestPreviewDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetNestsQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<IEnumerable<NestPreviewDTO>> Handle(GetNestsQuery request, CancellationToken cancellationToken)
        {
            var nests = await _dbContext.Nests
                .AsNoTracking()
                .Include(x => x.Members)
                .Include(x => x.TextChannels)
                .Include(x => x.VoiceChannels)
                .Where(x => (request.OwnerId == null || x.OwnerId == request.OwnerId) && 
                    (request.MemberId == null || x.Members.Any(y => y.UserId == request.MemberId)))
                .ToListAsync();

            return _mapper.Map<List<NestPreviewDTO>>(nests);
        }
    }
}
