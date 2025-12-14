using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database.Models
{
    public class PrivateChat
    {
        public long Id { get; set; }
        public long User1Id { get; set; }
        public long User2Id { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<PrivateChatMessage> Messages { get; set; }
    }
}
