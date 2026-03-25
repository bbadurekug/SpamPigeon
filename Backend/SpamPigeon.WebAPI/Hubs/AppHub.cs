using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace SpamPigeon.WebAPI.Hubs
{
    [Authorize]
    public class AppHub : Hub
    {
        public class IceCandidateDto
        {
            public object Candidate { get; set; }
            public string To { get; set; }
        }

        public async Task JoinChannel(string channelName)
        {
            Console.WriteLine($"User {Context.UserIdentifier} joined {channelName}");
            await Groups.AddToGroupAsync(Context.ConnectionId, channelName);
        }

        public async Task LeaveChannel(string channelName)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, channelName);
        }

        public async Task SendWebRtcOffer(string channelName, object data)
        {
            Console.WriteLine($"User {Context.UserIdentifier} sends offer");
            await Clients.Group(channelName).SendAsync("WebRTC_Offer", new
            {
                fromUserId = Context.UserIdentifier,
                channelName,
                sdp = data
            });
        }

        public async Task SendWebRtcAnswer(string channelName, object data)
        {
            Console.WriteLine($"User {Context.UserIdentifier} answers to offer");
            await Clients.Group(channelName).SendAsync("WebRTC_Answer", new
            {
                fromUserId = Context.UserIdentifier,
                channelName,
                sdp = data
            });
        }

        public async Task SendIceCandidate(string channelName, IceCandidateDto data)
        {
            await Clients.Group(channelName).SendAsync("WebRTC_IceCandidate", new
            {
                fromUserId = Context.UserIdentifier,
                channelName,
                candidate = data.Candidate
            });
        }

        public async Task EndCall(string channelName)
        {
            await Clients.Group(channelName).SendAsync("CallEnded");
        }
    }
 }
