using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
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
    public class CreateUserCommand : IRequest<long>
    {
        public string Nick { get; set; }
        public string DisplayedName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public string ConfirmedPassword { get; set; }
        public Gender Gender { get; set; }
        public DateTime DateOfBirth { get; set; }
    }

    public class CreateUserCommandValidator : AbstractValidator<CreateUserCommand>
    {
        public CreateUserCommandValidator(IAppDbContext dbContext)
        {
            RuleFor(x => x.Nick)
                .NotEmpty()
                .MustAsync(async (nick, _) => await dbContext.Users.AllAsync(u => u.Nick != nick))
                .WithMessage("Property '{PropertyName}' must be unique and non-empty text")
                .WithErrorCode("USER_JUST_EXISTS");

            RuleFor(x => x.Email).EmailAddress();

            RuleFor(x => x.Password).NotEmpty().Equal(x => x.ConfirmedPassword);

            RuleFor(x => x.Gender).IsInEnum();

            RuleFor(x => x.DateOfBirth).LessThan(DateTime.UtcNow);
        }
    }

    public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IPasswordHasher<User> _passwordHasher;

        public CreateUserCommandHandler(IAppDbContext dbContext, IMapper mapper, IPasswordHasher<User> passwordHasher)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _passwordHasher = passwordHasher;
        }

        public async Task<long> Handle(CreateUserCommand request, CancellationToken cancellationToken)
        {
            var user = _mapper.Map<User>(request);
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

            await _dbContext.Users.AddAsync(user);
            await _dbContext.SaveChangesAsync();

            return user.Id;
        }
    }
}
