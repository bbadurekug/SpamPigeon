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
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Application.Requests.Tokens;

namespace SpamPigeon.Application.Requests.Users
{
    public class DeleteUserCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeleteUserCommandValidator : AbstractValidator<DeleteUserCommand>
    {
        public DeleteUserCommandValidator(IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x.Id)
                .MustAsync(async (id, _) => await userContext.IsLoggedUserOrAdmin(id))
                .WithAccessDeniedMessage();
        }
    }

    public class DeleteUserCommandHandler : IRequestHandler<DeleteUserCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;
        private readonly IAuthenticatedUserContext _userContext;

        public DeleteUserCommandHandler(IAppDbContext dbContext, IMediator mediator, IAuthenticatedUserContext userContext)
        {
            _dbContext = dbContext;
            _mediator = mediator;
            _userContext = userContext;
        }

        public async Task Handle(DeleteUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _dbContext.Users.FindAsync(request.Id);
            _dbContext.Users.Remove(user);
            await _dbContext.SaveChangesAsync();

            if (_userContext.UserId == request.Id)
                await _mediator.Send(new DeleteTokenCommand());
        }
    }
}
