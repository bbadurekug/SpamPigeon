using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.PrivateChats
{
    public class PrivateChatDTO
    {
        public long Id { get; set; }
        public long User1Id { get; set; }
        public long User2Id { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<PrivateChatMessageDTO> Messages { get; set; }
    }
}
