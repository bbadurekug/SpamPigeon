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
            await Groups.AddToGroupAsync(Context.ConnectionId, channelName);
        }

        public async Task LeaveChannel(string channelName)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, channelName);
        }

        public async Task SendWebRtcOffer(string toUserId, object data)
        {
            await Clients.User(toUserId).SendAsync("WebRTC_Offer", new
            {
                fromUserId = Context.UserIdentifier,
                sdp = data
            });
        }

        public async Task SendWebRtcAnswer(string toUserId, object data)
        {
            Console.WriteLine($"User {Context.UserIdentifier} answers to offer");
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
            Console.WriteLine(users);
            await Clients.Users(users).SendAsync("CallEnded");
        }
    }
 }
