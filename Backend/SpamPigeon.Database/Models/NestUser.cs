using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database.Models
{
    public class NestUser
    {
        public long NestId { get; set; }
        public long UserId { get; set; }
        public DateTime JoinedAt { get; set; }
    }
}
