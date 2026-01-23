using MediatR;
using Microsoft.AspNetCore.SignalR;
using SpamPigeon.Application.Notifications.PrivateChats;
using SpamPigeon.WebAPI.Hubs;
using SpamPigeon.WebAPI.Hubs.Clients;

namespace SpamPigeon.WebAPI.NotificationHandlers
{
    public class PrivateChatMessageCreatedNotificationHandler : INotificationHandler<PrivateChatMessageCreatedNotification>
    {
        private readonly IHubContext<AppHub, IAppHubClient> _hub;

        public PrivateChatMessageCreatedNotificationHandler(IHubContext<AppHub, IAppHubClient> hub)
        {
            _hub = hub;
        }

        public async Task Handle(PrivateChatMessageCreatedNotification notification, CancellationToken cancellationToken)
        {
            var usersIds = notification.UsersToNotify.Select(x => x.ToString()).ToArray();
            await _hub.Clients.Users(usersIds).PrivateChatMessageCreated(notification.NewMessage);
        }
    }
}
