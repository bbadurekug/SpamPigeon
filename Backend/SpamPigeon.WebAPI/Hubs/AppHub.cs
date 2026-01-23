using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using SpamPigeon.WebAPI.Hubs.Clients;

namespace SpamPigeon.WebAPI.Hubs
{
    [Authorize]
    public class AppHub : Hub<IAppHubClient>
    {
    }
}
