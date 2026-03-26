using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.PrivateChats
{
    public class PrivateChatMessageFileDTO
    {
        public long Id { get; set; }
        public long MessageId { get; set; }
        public string FilePath { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? EditedAt { get; set; }
    }
}
