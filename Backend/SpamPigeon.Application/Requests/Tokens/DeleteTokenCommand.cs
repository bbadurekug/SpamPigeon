using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Common;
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
        private readonly AuthorizationConfig _authorizationConfig;

        public DeleteTokenCommandHandler(IHttpContextAccessor contextAccessor, AuthorizationConfig authorizationConfig)
        {
            _contextAccessor = contextAccessor;
            _authorizationConfig = authorizationConfig;
        }

        public Task Handle(DeleteTokenCommand request, CancellationToken cancellationToken)
        {
            _contextAccessor.HttpContext.Response.Cookies.Delete(_authorizationConfig.TokenCookieName);
            return Task.CompletedTask;
        }
    }
}
