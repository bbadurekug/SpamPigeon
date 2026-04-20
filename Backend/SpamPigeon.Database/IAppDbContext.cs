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
        DbSet<User> Users { get; set; }
        DbSet<Friendship> Friendships { get; set; }
        DbSet<FriendshipInvitation> FriendshipInvitations { get; set; }
        DbSet<PrivateChat> PrivateChats { get; set; }
        DbSet<PrivateChatMessage> PrivateChatMessages { get; set; }
        DbSet<PrivateChatMessageFile> PrivateChatMessageFiles { get; set; }
        DbSet<Nest> Nests { get; set; }
        DbSet<NestUser> NestUsers { get; set; }
        DbSet<NestVoiceChannel> NestVoiceChannels { get; set; }
        DbSet<NestTextChannel> NestTextChannels { get; set; }
        DbSet<NestTextChannelMessage> NestTextChannelMessages { get; set; }
        DbSet<NestTextChannelMessageFile> NestTextChannelMessageFiles { get; set; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
