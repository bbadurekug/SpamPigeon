using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.Nests
{
    public class NestUserDTO
    {
        public long NestId { get; set; }
        public long UserId { get; set; }
        public string Nick { get; set; }
        public string DisplayedName { get; set; }
        public string ImageData { get; set; }
        public DateTime JoinedAt { get; set; }
    }
}
