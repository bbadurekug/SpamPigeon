using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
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
    public class CreateNestCommand : IRequest<long>
    {
        public string Name { get; set; }
        public long OwnerId { get; set; }
        public string LogoPath { get; set; }
    }

    public class CreateNestCommandValidator : AbstractValidator<CreateNestCommand> 
    {
        public CreateNestCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.OwnerId)
                .MustAsync(async (ownerId, _) => await userContext.IsLoggedUserOrAdmin(ownerId))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                {
                    RuleFor(x => x.Name)
                        .NotEmpty();

                    RuleFor(x => x.LogoPath)
                        .Base64String()
                        .When(command => command.LogoPath != null);
                });
        }
    }

    public class CreateNestCommandHandler : IRequestHandler<CreateNestCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public CreateNestCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext; 
            _mapper = mapper;
        }

        public async Task<long> Handle(CreateNestCommand request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var newNest = _mapper.Map<Nest>(request);
            newNest.CreatedAt = now;
            newNest.JoinCode = Guid.NewGuid().ToString()[..6];
            newNest.Members = new List<NestUser> 
            {
                new NestUser
                {
                    UserId = request.OwnerId,
                    JoinedAt = now
                }
            };
            newNest.TextChannels = new List<NestTextChannel>
            {
                new NestTextChannel { Name = "general" }
            };
            newNest.VoiceChannels = new List<NestVoiceChannel>
            {
                new NestVoiceChannel { Name = "General" }
            };

            await _dbContext.Nests.AddAsync(newNest);
            await _dbContext.SaveChangesAsync();

            return newNest.Id;
        }
    }
}
