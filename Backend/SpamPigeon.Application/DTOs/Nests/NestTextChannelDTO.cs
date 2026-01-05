using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.Nests
{
    public class NestTextChannelDTO
    {
        public long Id { get; set; }
        public long NestId { get; set; }
        public string Name { get; set; }

        public List<NestTextChannelMessageDTO> Messages { get; set; }
    }
}
