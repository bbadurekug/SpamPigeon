using SpamPigeon.Database.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database.Models
{
    public class User
    {
        public long Id { get; set; }
        public string Nick { get; set; }
        public string DisplayedName { get; set; }
        public string Email { get; set; }
        public string PasswordHash { get; set; }
        public string Bio { get; set; }
        public Gender Gender { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string ImageData { get; set; }
        public bool IsAdmin { get; set; }

        public List<Friendship> Friendships { get; set; } // 
        public List<FriendshipInvitation> SentInvitations { get; set; }
        public List<FriendshipInvitation> ReceivedInvitations { get; set; }
    }
}
