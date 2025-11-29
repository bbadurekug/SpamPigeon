using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.PrivateChats
{
    public class InitPrivateChatMessageDTO
    {
        public long AuthorId { get; set; }
        public string Content { get; set; }
    }
}
