using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Notifications
{
    public class PrivateChatMessageCreatedNotification : INotification
    {
        public long[] UsersToNotify { get; set; }
        public object NewMessage { get; set; } // TODO: changing object to specific type would be a great idea
    }
}
