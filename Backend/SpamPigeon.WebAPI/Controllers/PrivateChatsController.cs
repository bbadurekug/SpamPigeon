using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Application.Requests.PrivateChats;

namespace SpamPigeon.WebAPI.Controllers
{
    [Route("api/private-chats")]
    [ApiController]
    public class PrivateChatsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public PrivateChatsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetPrivateChats([FromQuery] GetPrivateChatsQuery query)
        {
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetPrivateChat([FromRoute] long id)
        {
            var result = await _mediator.Send(new GetPrivateChatQuery { Id = id });
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> CreatePrivateChat([FromBody] CreatePrivateChatCommand command)
        {
            var id = await _mediator.Send(command);
            return Ok(new { chatId = id });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePrivateChat([FromRoute] long id)
        {
            await _mediator.Send(new DeletePrivateChatCommand { Id = id });
            return Ok();
        }

        [HttpGet("messages")]
        public async Task<IActionResult> GetPrivateChatMessages([FromQuery] GetPrivateChatMessagesQuery query)
        {
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpGet("messages/{id}")]
        public async Task<IActionResult> GetPrivateChatMessage([FromRoute] long id)
        {
            var result = await _mediator.Send(new GetPrivateChatMessageQuery { Id = id });
            return Ok(result);
        }

        [HttpPost("messages")]
        public async Task<IActionResult> CreatePrivateChatMessage([FromBody] CreatePrivateChatMessageCommand command)
        {
            var id = await _mediator.Send(command);
            return Ok(new { messageId = id });
        }

        [HttpPut("messages")]
        public async Task<IActionResult> UpdatePrivateChatMessage([FromBody] UpdatePrivateChatMessageCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpDelete("messages/{id}")]
        public async Task<IActionResult> DeletePrivateChatMessage([FromRoute] long id)
        {
            await _mediator.Send(new DeletePrivateChatMessageCommand { Id = id });
            return Ok();
        }
    }
}
