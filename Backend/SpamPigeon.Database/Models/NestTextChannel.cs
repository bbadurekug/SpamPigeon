using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database.Models
{
    public class NestTextChannel
    {
        public long Id { get; set; }
        public long NestId { get; set; }
        public string Name { get; set; }

        public List<NestTextChannelMessage> Messages { get; set; }
    }
}
