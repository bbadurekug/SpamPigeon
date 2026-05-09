namespace SpamPigeon.WebAPI.DTOs.VoiceChannels
{
    public class VoiceChannelUserDto
    {
        public string ConnectionId { get; set; }
        public string UserId { get; set; }
        public bool IsCameraOn { get; set; } = false;
    }
}
