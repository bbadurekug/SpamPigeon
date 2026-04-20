using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database.Models
{
    public class Nest
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public long OwnerId { get; set; }
        public string LogoPath { get; set; }
        public DateTime CreatedAt { get; set; }
        public string JoinCode { get; set; }

        public List<NestUser> Members { get; set; }
        public List<NestTextChannel> TextChannels { get; set; }
        public List<NestVoiceChannel> VoiceChannels { get; set; }
    }
}
