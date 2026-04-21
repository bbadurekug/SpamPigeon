using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Application.Requests.Nests;

namespace SpamPigeon.WebAPI.Controllers
{
    [Route("api/nests")]
    [ApiController]
    public class NestsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public NestsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetNests([FromQuery] GetNestsQuery query)
        {
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetNest([FromRoute] long id)
        {
            var result = await _mediator.Send(new GetNestQuery { Id = id });
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> CreateNest([FromBody] CreateNestCommand command)
        {
            var nestId = await _mediator.Send(command);
            return Ok(new { nestId });
        }

        [HttpPut]
        public async Task<IActionResult> UpdateNest([FromBody] UpdateNestCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteNest([FromRoute] long id)
        {
            await _mediator.Send(new DeleteNestCommand { Id = id });
            return Ok();
        }

        [HttpPost("users")]
        public async Task<IActionResult> AddNestUser([FromBody] AddNestUserCommand command)
        {
            await _mediator.Send(command); 
            return Ok();
        }

        [HttpDelete("users")]
        public async Task<IActionResult> DeleteNestUser([FromBody] DeleteNestUserCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpGet("voice-channels")]
        public async Task<IActionResult> GetVoiceChannels([FromQuery] GetNestVoiceChannelsQuery query)
        {
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("voice-channels/{id}")]
        public async Task<IActionResult> GetVoiceChannel([FromRoute] long id)
        {
            var result = await _mediator.Send(new GetNestVoiceChannelQuery { Id = id });
            return Ok(result);
        }

        [HttpPost("voice-channels")]
        public async Task<IActionResult> CreateVoiceChannel([FromBody] CreateNestVoiceChannelCommand command)
        {
            var channelId = await _mediator.Send(command);
            return Ok(new { channelId });
        }

        [HttpPut("voice-channels")]
        public async Task<IActionResult> UpdateVoiceChannel([FromBody] UpdateNestVoiceChannelCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpDelete("voice-channels/{id}")]
        public async Task<IActionResult> DeleteVoiceChannel([FromRoute] long id)
        {
            await _mediator.Send(new DeleteNestVoiceChannelCommand { Id = id });
            return Ok();
        }

        [HttpGet("text-channels")]
        public async Task<IActionResult> GetTextChannels([FromQuery] GetNestTextChannelsQuery query)
        {
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("text-channels/{id}")]
        public async Task<IActionResult> GetTextChannel([FromRoute] long id)
        {
            var result = await _mediator.Send(new GetNestTextChannelQuery { Id = id });
            return Ok(result);
        }

        [HttpPost("text-channels")]
        public async Task<IActionResult> CreateTextChannel([FromBody] CreateNestTextChannelCommand command)
        {
            var channelId = await _mediator.Send(command); 
            return Ok(new { channelId });
        }

        [HttpPut("text-channels")]
        public async Task<IActionResult> UpdateTextChannel([FromBody] UpdateNestTextChannelCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpDelete("text-channels/{id}")]
        public async Task<IActionResult> DeleteTextChannel([FromRoute] long id)
        {
            await _mediator.Send(new DeleteNestTextChannelCommand { Id = id });
            return Ok();
        }

        [HttpGet("text-channels/{channelId}/messages")]
        public async Task<IActionResult> GetTextChannelMessages([FromRoute] long channelId)
        {
            var result = await _mediator.Send(new GetNestTextChannelMessagesQuery { ChannelId = channelId });
            return Ok(result);
        }

        [HttpGet("text-channels/messages/{id}")]
        public async Task<IActionResult> GetTextChannelMessage([FromRoute] long id)
        {
            var result = await _mediator.Send(new GetNestTextChannelMessageQuery { Id = id });
            return Ok(result);
        }

        [HttpPost("text-channels/messages")]
        public async Task<IActionResult> CreateTextChannelMessage([FromBody] CreateNestTextChannelMessageCommand command)
        {
            var messageId = await _mediator.Send(command);
            return Ok(new { messageId });
        }

        [HttpPut("text-channels/messages")]
        public async Task<IActionResult> UpdateTextChannelMessage([FromBody] UpdateNestTextChannelMessageCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpDelete("text-channels/messages/{id}")]
        public async Task<IActionResult> DeleteTextChannelMessage([FromRoute] long id)
        {
            await _mediator.Send(new DeleteNestTextChannelMessageCommand { Id = id });
            return Ok();
        }
    }
}
