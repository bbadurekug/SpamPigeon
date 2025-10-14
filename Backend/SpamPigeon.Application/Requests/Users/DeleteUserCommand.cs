using FluentValidation;
using MediatR;
using SpamPigeon.Database.Models;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace SpamPigeon.Application.Requests.Users
{
    public class DeleteUserCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeleteUserCommandValidator : AbstractValidator<DeleteUserCommand>
    {
        public DeleteUserCommandValidator(IAppDbContext dbContext)
        {
            RuleFor(x => x.Id)
                .MustAsync(async (id, _) => await dbContext.Users.AnyAsync(x => x.Id == id))
                .WithMessage("Not found user with given id");
        }
    }

    public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand>
    {
        private readonly IAppDbContext _dbContext;

        public DeleteUserCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(DeleteUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _dbContext.Users.FindAsync(request.Id);
            _dbContext.Users.Remove(user);
            await _dbContext.SaveChangesAsync();
        }
    }
}
