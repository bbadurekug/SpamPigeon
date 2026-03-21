using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.Nests
{
    public class NestUserPreviewDTO
    {
        public long NestId { get; set; }
        public long UserId { get; set; }
        public DateTime JoinedAt { get; set; }
    }
}
