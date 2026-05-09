using System.Collections.Concurrent;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using SpamPigeon.WebAPI.DTOs.VoiceChannels;

namespace SpamPigeon.WebAPI.Hubs
{
    [Authorize]
    public class AppHub : Hub
    {
        #region VOICE CHANNELS

        private static readonly ConcurrentDictionary<string, ConcurrentDictionary<string, VoiceChannelUserDto>> VoiceChannels = new();
        private static readonly ConcurrentDictionary<string, string> ConnectionToUser = new();
        
        public async Task JoinVoiceChannel(string channelId)
        {
            var userId = Context.UserIdentifier;
            var user = new VoiceChannelUserDto
            {
                ConnectionId = Context.ConnectionId,
                UserId = userId,
                IsCameraOn = false
            };

            var channel = VoiceChannels.GetOrAdd(channelId, _ => new ConcurrentDictionary<string, VoiceChannelUserDto>());
            channel[Context.ConnectionId] = user;

            await Groups.AddToGroupAsync(Context.ConnectionId, channelId);
            await Clients.Caller.SendAsync("VoiceChannelParticipants", channel.Values.Where(u => u.UserId != userId).Select(u => new { userId = u.UserId, isCameraOn = u.IsCameraOn }));
            await Clients.OthersInGroup(channelId).SendAsync("VoiceChannelUserJoined", new { userId = user.UserId });
        }
        
        public async Task LeaveVoiceChannel(string channelId)
        {
            if (VoiceChannels.TryGetValue(channelId, out var channel))
            {
                if (channel.Remove(Context.ConnectionId, out var user))
                {
                    await Clients.Group(channelId).SendAsync("VoiceChannelUserLeft", new { userId = user.UserId });

                    if (channel.IsEmpty)
                        VoiceChannels.TryRemove(channelId, out _);
                }
            }

            await Groups.RemoveFromGroupAsync(Context.ConnectionId, channelId);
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

        public async Task EndVoiceChannelCall(string toUserId)
        {
            var users = new List<string> { toUserId, Context.UserIdentifier };
            await Clients.Users(users).SendAsync("VoiceChannelCallEnded", new { peerId = Context.UserIdentifier });
        }

        public async Task CameraStateChanged(string channelId, bool isCameraOn)
        {
            if (VoiceChannels.TryGetValue(channelId, out var channel) && channel.TryGetValue(Context.ConnectionId, out var user))
            {
                user.IsCameraOn = isCameraOn;
            }

            await Clients.OthersInGroup(channelId).SendAsync("CameraStateChanged", new
            {
                userId = Context.UserIdentifier,
                isCameraOn
            });
        }

        public async Task CameraStateChangedDirect(string toUserId, bool isCameraOn)
        {
            await Clients.User(toUserId).SendAsync("CameraStateChanged", new
            {
                userId = Context.UserIdentifier,
                isCameraOn
            });
        }

        public override async Task OnConnectedAsync()
        {
            var userId = Context.UserIdentifier;

            if (userId != null)
                ConnectionToUser[Context.ConnectionId] = userId;

            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            foreach (var (channelName, channel) in VoiceChannels)
            {
                if (channel.Remove(Context.ConnectionId, out var user))
                {
                    await Clients.Group(channelName).SendAsync("VoiceChannelUserLeft", user.UserId);

                    if (channel.IsEmpty)
                        VoiceChannels.TryRemove(channelName, out _);
                }
            }

            ConnectionToUser.TryRemove(Context.ConnectionId, out _);

            await base.OnDisconnectedAsync(exception);
        }

        #endregion
    }
}
