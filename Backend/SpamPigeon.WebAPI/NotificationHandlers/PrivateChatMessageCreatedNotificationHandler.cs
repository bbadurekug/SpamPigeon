using MediatR;
using Microsoft.AspNetCore.SignalR;
using SpamPigeon.Application.Notifications;
using SpamPigeon.WebAPI.Hubs;

namespace SpamPigeon.WebAPI.NotificationHandlers
{
    public class PrivateChatMessageCreatedNotificationHandler : INotificationHandler<PrivateChatMessageCreatedNotification>
    {
        private readonly IHubContext<AppHub> _hub;

        public PrivateChatMessageCreatedNotificationHandler(IHubContext<AppHub> hub)
        {
            _hub = hub;
        }

        public async Task Handle(PrivateChatMessageCreatedNotification notification, CancellationToken cancellationToken)
        {
            var usersIds = notification.UsersToNotify.Select(x => x.ToString()).ToArray();

            await _hub.Clients.Users(usersIds)
                .SendAsync("PrivateChatMessageCreated", notification.NewMessage);
        }
    }
}
