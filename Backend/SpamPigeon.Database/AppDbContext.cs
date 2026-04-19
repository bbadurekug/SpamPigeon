using Microsoft.EntityFrameworkCore;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Database
{
    public class AppDbContext : DbContext, IAppDbContext
    {
        public DbSet<User> Users { get; set; }
        public DbSet<Friendship> Friendships { get; set; }
        public DbSet<FriendshipInvitation> FriendshipInvitations { get; set; }
        public DbSet<PrivateChat> PrivateChats { get; set; }
        public DbSet<PrivateChatMessage> PrivateChatMessages { get; set; }
        public DbSet<PrivateChatMessageFile> PrivateChatMessageFiles { get; set; }
        public DbSet<Nest> Nests { get; set; }
        public DbSet<NestUser> NestUsers { get; set; }
        public DbSet<NestVoiceChannel> NestVoiceChannels { get; set; }
        public DbSet<NestTextChannel> NestTextChannels { get; set; }
        public DbSet<NestTextChannelMessage> NestTextChannelMessages { get; set; }
        public DbSet<NestTextChannelMessageFile> NestTextChannelMessageFiles { get; set; }

        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) 
        { 
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                var idProperty = entityType.FindProperty("Id");
                if (idProperty != null)
                    idProperty.ValueGenerated = Microsoft.EntityFrameworkCore.Metadata.ValueGenerated.OnAdd;
            }

            modelBuilder.Entity<Friendship>().HasKey(f => new { f.UserId, f.FriendId });
            modelBuilder.Entity<FriendshipInvitation>().HasKey(i => new { i.SenderId, i.ReceiverId });

            modelBuilder.Entity<Friendship>()
                 .HasOne<User>()
                 .WithMany()
                 .HasForeignKey(f => f.UserId)
                 .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Friendship>()
                 .HasOne<User>()
                 .WithMany()
                 .HasForeignKey(f => f.FriendId)
                 .OnDelete(DeleteBehavior.Cascade);

             modelBuilder.Entity<FriendshipInvitation>()
                 .HasOne<User>()
                 .WithMany()
                 .HasForeignKey(fi => fi.SenderId)
                 .OnDelete(DeleteBehavior.Cascade);

             modelBuilder.Entity<FriendshipInvitation>()
                 .HasOne<User>()
                 .WithMany()
                 .HasForeignKey(fi => fi.ReceiverId)
                 .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PrivateChat>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(pc => pc.User1Id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PrivateChat>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(pc => pc.User2Id)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PrivateChat>()
                .HasMany(pc => pc.Messages)
                .WithOne()
                .HasForeignKey(pcm => pcm.PrivateChatId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PrivateChatMessage>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(pcm => pcm.AuthorId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PrivateChatMessage>()
                .HasOne<PrivateChatMessage>()
                .WithMany()
                .HasForeignKey(pcm => pcm.ReplyToMessageId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<PrivateChatMessage>()
                .HasMany(pcm => pcm.Files)
                .WithOne()
                .HasForeignKey(pcmf => pcmf.MessageId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Nest>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(n => n.OwnerId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Nest>()
                .HasMany(n => n.TextChannels)
                .WithOne()
                .HasForeignKey(tc => tc.NestId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Nest>()
                .HasMany(n => n.VoiceChannels)
                .WithOne()
                .HasForeignKey(tc => tc.NestId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<NestUser>().HasKey(nu => new { nu.NestId, nu.UserId });

            modelBuilder.Entity<NestUser>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(nu => nu.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<NestUser>()
                .HasOne<Nest>()
                .WithMany(n => n.Members)
                .HasForeignKey(nu => nu.NestId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<NestTextChannel>()
                .HasMany(c => c.Messages)
                .WithOne()
                .HasForeignKey(m => m.ChannelId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<NestTextChannelMessage>()
                .HasOne<User>()                      
                .WithMany()
                .HasForeignKey(m => m.AuthorId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<NestTextChannelMessage>()
                .HasOne<NestTextChannelMessage>()      
                .WithMany()
                .HasForeignKey(m => m.ReplyToMessageId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<NestTextChannelMessage>()
                .HasMany(m => m.Files)
                .WithOne()
                .HasForeignKey(f => f.MessageId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
