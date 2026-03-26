using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.PrivateChats
{
    public class PrivateChatMessageDTO
    {
        public long Id { get; set; }
        public long PrivateChatId { get; set; }
        public long AuthorId { get; set; }
        public string Content { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? EditedAt { get; set; }
        public long? ReplyToMessageId { get; set; }
        public List<PrivateChatMessageFileDTO> Files { get; set; }
    }
}
