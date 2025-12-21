using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using SpamPigeon.Application.Authentication;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Tokens
{
    public class DeleteTokenCommand : IRequest
    {
    }

    public class DeleteTokenCommandValidator : AbstractValidator<DeleteTokenCommand>
    {
        public DeleteTokenCommandValidator(IAuthenticatedUserContext userContext) 
        {
            RuleFor(x => x)
                .Must(_ => userContext.IsAuthenticated)
                .WithMessage("Not authenticated");
        }
    }

    public class DeleteTokenCommandHandler : IRequestHandler<DeleteTokenCommand>
    {
        private readonly IHttpContextAccessor _contextAccessor;

        public DeleteTokenCommandHandler(IHttpContextAccessor contextAccessor)
        {
            _contextAccessor = contextAccessor;
        }

        public Task Handle(DeleteTokenCommand request, CancellationToken cancellationToken)
        {
            _contextAccessor.HttpContext.Response.Cookies.Delete("access-token-cookie");
            return Task.CompletedTask;
        }
    }
}
