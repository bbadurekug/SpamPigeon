using MediatR;
using Microsoft.AspNetCore.SignalR;
using SpamPigeon.Application.Notifications;
using SpamPigeon.WebAPI.Hubs;

namespace SpamPigeon.WebAPI.NotificationHandlers
{
    public class RequestResultNotificationHandler : INotificationHandler<RequestResultNotification>
    {
        private readonly IHubContext<AppHub> _hub;

        public RequestResultNotificationHandler(IHubContext<AppHub> hub)
        {
            _hub = hub;
        }

        public async Task Handle(RequestResultNotification notification, CancellationToken cancellationToken)
        {
            var usersIds = notification.UsersToNotify.Select(x => x.ToString()).ToArray();

            await _hub.Clients.Users(usersIds).SendAsync(notification.NotificationName, notification.NotificationContent);
        }
    }
}
