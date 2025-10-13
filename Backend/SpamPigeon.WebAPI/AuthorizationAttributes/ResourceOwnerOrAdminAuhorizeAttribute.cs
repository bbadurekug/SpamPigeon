using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Database.Models;
using SpamPigeon.Database;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace SpamPigeon.WebAPI.AuthorizationAttributes
{
    public class ResourceOwnerOrAdminAuhorizeAttribute : AuthorizeAttribute, IAsyncAuthorizationFilter
    {
        public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
        {
            var loggedUserId = context.HttpContext.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (loggedUserId is null)
            {
                context.Result = new UnauthorizedResult();
                return;
            }

            var dbContext = context.HttpContext.RequestServices.GetService<IAppDbContext>();
            var routeUser = await GetUserFromQuery(context, dbContext);

            if (routeUser is null)
            {
                context.Result = new BadRequestObjectResult(new { message = "Podany użytkownik w url nie istnieje" });
                return;
            }

            var ownerId = routeUser.Id.ToString();
            var loggedUser = await dbContext.Users.FirstAsync(u => u.Id.ToString() == loggedUserId);
            if (loggedUserId != ownerId && !loggedUser.IsAdmin)
            {
                context.Result = new ForbidResult();
                return;
            }
        }

        private async static Task<User> GetUserFromQuery(AuthorizationFilterContext context, IAppDbContext dbContext)
        {
            long? userId = null;
            if (context.HttpContext.Request.RouteValues.TryGetValue("id", out var idFromQuery))
                userId = long.Parse(idFromQuery.ToString());
            else
                userId = long.Parse(context.HttpContext.Request.RouteValues["userId"].ToString());

            return await dbContext.Users.FirstOrDefaultAsync(u => u.Id == userId);
        }
    }
}
