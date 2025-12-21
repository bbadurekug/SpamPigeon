using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.Users;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Users
{
    public class GetUsersQuery : IRequest<List<UserPreviewDTO>>
    {
    }

    public class GetUsersQueryValidator : AbstractValidator<GetUsersQuery>
    {
        public GetUsersQueryValidator(IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .MustAsync(async (_, __) => await userContext.IsAdminLogged())
                .WithAccessDeniedMessage();
        }
    }

    public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, List<UserPreviewDTO>>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public GetUsersQueryHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<List<UserPreviewDTO>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
        {
            var users = await _dbContext.Users.AsNoTracking().ToListAsync();
            return _mapper.Map<List<UserPreviewDTO>>(users);
        }
    }
}
