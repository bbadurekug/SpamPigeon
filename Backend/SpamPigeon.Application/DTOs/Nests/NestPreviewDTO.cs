using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.Nests
{
    public class NestPreviewDTO
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public long OwnerId { get; set; }
        public string ImageData { get; set; }
        public DateTime CreatedAt { get; set; }
        public string JoinCode { get; set; }

        public List<NestUserPreviewDTO> Members { get; set; }
        public List<NestTextChannelPreviewDTO> TextChannels { get; set; }
    }
}
