using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Database;
using System.Security.Claims;

namespace SpamPigeon.WebAPI.Authentication
{
    public class AuthenticatedUserContext : IAuthenticatedUserContext
    {
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IAppDbContext _dbContext;

        public AuthenticatedUserContext(IHttpContextAccessor httpContextAccessor, IAppDbContext dbContext)
        {
            _httpContextAccessor = httpContextAccessor;
            _dbContext = dbContext;
        }

        public bool IsAuthenticated => _httpContextAccessor.HttpContext?.User?.Identity?.IsAuthenticated == true;

        public long? UserId
        {
            get
            {
                var userId = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                return userId is null || !IsAuthenticated ? null : long.Parse(userId);
            }
        }

        public Task<bool> IsAdminLogged() => _dbContext.Users.AnyAsync(x => x.Id == this.UserId && x.IsAdmin);

        public Task<bool> IsLoggedUserOrAdmin(params long?[] ids) => _dbContext.Users.AnyAsync(x => x.Id == this.UserId && (x.IsAdmin || ids.Contains(x.Id)));
    }
}
