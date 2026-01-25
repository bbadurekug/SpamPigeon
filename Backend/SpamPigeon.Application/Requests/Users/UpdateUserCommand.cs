using AutoMapper;
using FluentValidation;
using MediatR;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using SpamPigeon.Database.Enums;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Users
{
    public class UpdateUserCommand : IRequest
    {
        public long Id { get; set; }
        public string DisplayedName { get; set; }
        public string Email { get; set; }
        public string Bio { get; set; }
        public Gender Gender { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string ImageData { get; set; }
    }

    public class UpdateUserCommandValidator : AbstractValidator<UpdateUserCommand>
    {
        public UpdateUserCommandValidator(IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.Id)
                .MustAsync(async (id, _) => await userContext.IsLoggedUserOrAdmin(id))
                .WithAccessDeniedMessage()
                .DependentRules(() =>
                {
                    RuleFor(x => x.Email).EmailAddress();

                    RuleFor(x => x.Gender).IsInEnum();

                    RuleFor(x => x.DateOfBirth).LessThan(DateTime.UtcNow);

                    RuleFor(x => x.ImageData)
                        .Base64String()
                        .When(x => x.ImageData != null);
                });
        }
    }

    public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public UpdateUserCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task Handle(UpdateUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _dbContext.Users.FindAsync(request.Id);
            _mapper.Map(request, user);
            await _dbContext.SaveChangesAsync();
        }
    }
}
