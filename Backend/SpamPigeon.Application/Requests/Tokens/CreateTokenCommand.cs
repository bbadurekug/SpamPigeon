using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SpamPigeon.Application.Common;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Tokens
{
    public class CreateTokenCommand : IRequest<long>
    {
        public string Login { get; set; }
        public string Password { get; set; }
    }

    public class CreateTokenCommandValidator : AbstractValidator<CreateTokenCommand>
    {
        public CreateTokenCommandValidator(IAppDbContext dbContext, IPasswordHasher<User> passwordHasher)
        {
            RuleFor(x => x).CustomAsync(async (x, ctx, _) =>
            {
                var user = await dbContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Nick == x.Login);
                if (user is null)
                {
                    ctx.AddFailure("Invalid login or password");
                    return;
                }
                
                var checkingResult = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, x.Password);
                if (checkingResult is PasswordVerificationResult.Failed)
                    ctx.AddFailure("Invalid login or password");
            });
        }
    }

    public class CreateTokenCommandHandler : IRequestHandler<CreateTokenCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IHttpContextAccessor _contextAccessor;
        private readonly AuthorizationConfig _authorizationConfig;

        public CreateTokenCommandHandler(IAppDbContext context, IHttpContextAccessor contextAccessor, AuthorizationConfig authorizationConfig)
        {
            _dbContext = context;
            _contextAccessor = contextAccessor;
            _authorizationConfig = authorizationConfig;
        }

        public async Task<long> Handle(CreateTokenCommand request, CancellationToken cancellationToken)
        {
            var userId = await _dbContext.Users
                .Where(x => x.Nick == request.Login)
                .Select(x => x.Id)
                .FirstAsync();
            
            var claims = new List<Claim> { new Claim(ClaimTypes.NameIdentifier, userId.ToString()) };
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_authorizationConfig.JWTKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expires = DateTime.UtcNow.AddYears(10);

            var jwtSecurityToken = new JwtSecurityToken(_authorizationConfig.JWTIssuer, _authorizationConfig.JWTAudience, claims, null, expires, credentials);
            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.WriteToken(jwtSecurityToken);

            _contextAccessor.HttpContext.Response.Cookies.Append(_authorizationConfig.TokenCookieName, token, new CookieOptions
            {
                HttpOnly = true,
                Secure = false, // TODO: użyj secure mode gdy aplikacja będzie chodzić na https
                Path = "/"
            });

            return userId;
        }
    }
}
