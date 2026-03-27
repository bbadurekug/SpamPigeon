using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.Nests
{
    public class NestTextChannelMessageFileDTO
    {
        public long Id { get; set; }
        public long MessageId { get; set; }
        public string FilePath { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
