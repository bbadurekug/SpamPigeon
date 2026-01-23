using SpamPigeon.Application.Notifications.PrivateChats.ResultDTOs;

namespace SpamPigeon.WebAPI.Hubs.Clients
{
    public interface IAppHubClient
    {
        Task PrivateChatMessageCreated(PrivateChatMessageCreatedNotificationResultDTO newMessage);
    }
}
