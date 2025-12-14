using Microsoft.EntityFrameworkCore;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database
{
    public interface IAppDbContext
    {
        DbSet<Test> Tests { get; set; }
        DbSet<User> Users { get; set; }
        DbSet<Friendship> Friendships { get; set; }
        DbSet<FriendshipInvitation> FriendshipInvitations { get; set; }
        DbSet<PrivateChat> PrivateChats { get; set; }
        DbSet<PrivateChatMessage> PrivateChatMessages { get; set; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
