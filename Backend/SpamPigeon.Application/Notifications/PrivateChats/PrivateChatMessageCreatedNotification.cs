using MediatR;
using SpamPigeon.Application.Notifications.PrivateChats.ResultDTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Notifications.PrivateChats
{
    public class PrivateChatMessageCreatedNotification : INotification
    {
        public long[] UsersToNotify { get; set; }
        public PrivateChatMessageCreatedNotificationResultDTO NewMessage { get; set; }
    }
}
