using System.Collections.Concurrent;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace SpamPigeon.WebAPI.Hubs
{
    [Authorize]
    public class AppHub : Hub
    {
        private static readonly ConcurrentDictionary<string, Dictionary<string, ChannelUser>> Channels = new();

        private static readonly ConcurrentDictionary<string, string> ConnectionToUser = new();
        public class IceCandidateDto
        {
            public object Candidate { get; set; }
            public string To { get; set; }
        }

        public class ChannelUser
        {
            public string ConnectionId { get; set; }
            public string UserId { get; set; }
        }

        public async Task JoinChannel(string channelName)
        {
            var userId = Context.UserIdentifier;

            var user = new ChannelUser
            {
                ConnectionId = Context.ConnectionId,
                UserId = userId,
            };

            var channel = Channels.GetOrAdd(channelName, _ => new Dictionary<string, ChannelUser>());

            channel[Context.ConnectionId] = user;

            await Groups.AddToGroupAsync(Context.ConnectionId, channelName);

            await Clients.Caller.SendAsync("ChannelParticipants",
                channel.Values.Where(u => u.UserId != userId).Select(u => u.UserId)
            );

            await Clients.OthersInGroup(channelName).SendAsync("UserJoined", new 
            {
                userId = user.UserId,
            });
        }
        
        public async Task LeaveChannel(string channelName)
        {
            if (Channels.TryGetValue(channelName, out var channel))
            {
                if (channel.Remove(Context.ConnectionId, out var user))
                {
                    await Clients.Group(channelName).SendAsync("UserLeft", new 
                    {
                        userId = user.UserId
                    });

                    if (channel.Count == 0)
                    {
                        Channels.TryRemove(channelName, out _);
                    }
                }
            }

            await Groups.RemoveFromGroupAsync(Context.ConnectionId, channelName);
        }

        public async Task SendWebRtcOffer(string toUserId, string callType, object data)
        {
            await Clients.User(toUserId).SendAsync("WebRTC_Offer", new
            {
                fromUserId = Context.UserIdentifier,
                callType,
                sdp = data
            });
        }

        public async Task SendWebRtcAnswer(string toUserId, object data)
        {
            await Clients.User(toUserId).SendAsync("WebRTC_Answer", new
            {
                fromUserId = Context.UserIdentifier,
                sdp = data
            });
        }

        public async Task SendIceCandidate(string toUserId, IceCandidateDto data)
        {
            await Clients.User(toUserId).SendAsync("WebRTC_IceCandidate", new
            {
                fromUserId = Context.UserIdentifier,
                candidate = data.Candidate
            });
        }

        public async Task EndCall(string toUserId)
        {
            var users = new List<string> { toUserId, Context.UserIdentifier };
            await Clients.Users(users).SendAsync("CallEnded", new
            {
                peerId = Context.UserIdentifier
            });
        }

        public override async Task OnConnectedAsync()
        {
            var userId = Context.UserIdentifier;

            if (userId != null)
            {
                ConnectionToUser[Context.ConnectionId] = userId;
            }

            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            foreach (var (channelName, channel) in Channels)
            {
                if (channel.Remove(Context.ConnectionId, out var user))
                {
                    await Clients.Group(channelName)
                        .SendAsync("UserLeft", user.UserId);

                    if (channel.Count == 0)
                    {
                        Channels.TryRemove(channelName, out _);
                    }
                }
            }

            ConnectionToUser.TryRemove(Context.ConnectionId, out _);

            await base.OnDisconnectedAsync(exception);
        }
    }
 }
