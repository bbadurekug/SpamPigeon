using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Notifications
{
    public class RequestResultNotification : INotification
    {
        public string NotificationName { get; set; }
        public long[] UsersToNotify { get; set; }
        public object NotificationContent { get; set; }

        public RequestResultNotification(string notificationName, long[] usersToNotify, object notificationContent)
        {
            NotificationName = notificationName;
            UsersToNotify = usersToNotify;
            NotificationContent = notificationContent;
        }
    }
}
