using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.Nests
{
    public class UpdateNestTextChannelMessageFileDTO
    {
        public long? Id { get; set; }
        public string FilePath { get; set; }
    }
}
