using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database.Models
{
    public class FriendshipInvitation
    {
        public long SenderId { get; set; }
        public long ReceiverId { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
