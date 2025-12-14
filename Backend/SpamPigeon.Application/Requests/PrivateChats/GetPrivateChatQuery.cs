using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class GetPrivateChatQuery : IRequest<PrivateChatDTO>
    {
        public long Id { get; set; }
    }

    public class GetPrivateChatQueryValidator : AbstractValidator<GetPrivateChatQuery>
    {
        public GetPrivateChatQueryValidator(IAppDbContext dbContext) 
        {
            RuleFor(x => x.Id)
                .MustAsync(async (id, _) => await dbContext.PrivateChats.AnyAsync(x => x.Id == id))
                .WithMessage("Private chat does not exist");
        }
    }

    public class GetPrivateChatQueryHandler : IRequestHandler<GetPrivateChatQuery, PrivateChatDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetPrivateChatQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<PrivateChatDTO> Handle(GetPrivateChatQuery request, CancellationToken cancellationToken)
        {
            var chat = await _dbContext.PrivateChats
                .AsNoTracking()
                .Include(x => x.Messages)
                .FirstAsync(x => x.Id == request.Id);

            return _mapper.Map<PrivateChatDTO>(chat);
        }
    }
}
