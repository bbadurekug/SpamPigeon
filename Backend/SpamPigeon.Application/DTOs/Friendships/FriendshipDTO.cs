using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.Friendships
{
    public class FriendshipDTO
    {
        public long UserId { get; set; }
        public long FriendId { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
