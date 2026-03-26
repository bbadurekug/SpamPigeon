using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.DTOs.PrivateChats
{
    public class UpdatePrivateChatMessageFileDto
    {
        public long? Id { get; set; }
        public string FileData { get; set; } // TODO: change it to FilePath
    }
}
