using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Database;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace SpamPigeon.WebAPI.AuthorizationAttributes
{
    public class AdminAuthorizeAttribute : AuthorizeAttribute, IAsyncAuthorizationFilter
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
            var loggedUser = await dbContext.Users.FirstAsync(user => user.Id.ToString() == loggedUserId);
            if (!loggedUser.IsAdmin)
            {
                context.Result = new ForbidResult();
                return;
            }
        }
    }
}
