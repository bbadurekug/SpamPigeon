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
    public class GetNestTextChannelMessageQuery : IRequest<NestTextChannelMessageDTO>
    {
        public long Id { get; set; }
    }

    public class GetNestTextChannelMessageQueryValidator : AbstractValidator<GetNestTextChannelMessageQuery>
    {
        public GetNestTextChannelMessageQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.Id)
                .CustomAsync(async (messageId, ctx, _) =>
                {
                    var channelId = await dbContext.NestTextChannelMessages.Where(x => x.Id == messageId)
                        .Select(x => (long?)x.ChannelId)
                        .FirstOrDefaultAsync();

                    if (channelId is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var nestId = await dbContext.NestTextChannels.Where(x => x.Id == channelId)
                        .Select(x => (long?)x.NestId)
                        .FirstAsync();

                    var membersIds = await dbContext.Nests.Where(x => x.Id == nestId)
                        .Select(x => x.Members.Select(y => (long?)y.UserId).ToArray())
                        .FirstAsync();

                    var authPassed = await userContext.IsLoggedUserOrAdmin(membersIds);
                    if (!authPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class GetNestTextChannelMessageQueryHandler : IRequestHandler<GetNestTextChannelMessageQuery, NestTextChannelMessageDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetNestTextChannelMessageQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<NestTextChannelMessageDTO> Handle(GetNestTextChannelMessageQuery request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.NestTextChannelMessages
                .AsNoTracking()
                .Include(x => x.Files)
                .FirstAsync(x => x.Id == request.Id);

            return _mapper.Map<NestTextChannelMessageDTO>(message);
        }
    }
}
