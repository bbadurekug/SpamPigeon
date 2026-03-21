using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Application.Requests.Friendships;

namespace SpamPigeon.WebAPI.Controllers
{
    [Route("api/friendships")]
    [ApiController]
    public class FriendshipsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public FriendshipsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetFriendships([FromQuery] GetFriendshipsQuery query)
        {
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpDelete]
        public async Task<IActionResult> DeleteFriendship([FromBody] DeleteFriendshipCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpGet("invitations")]
        public async Task<IActionResult> GetFriendshipInvitations([FromQuery] GetFriendshipInvitationsQuery query)
        {
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        [HttpPost("invitations")]
        public async Task<IActionResult> CreateFriendshipInvitation([FromBody] CreateFriendshipInvitationCommand command)
        {
            var invitation = await _mediator.Send(command);
            return Ok(invitation);
        }

        [HttpPost("invitations/approval")]
        public async Task<IActionResult> ApproveFriendshipInvitation([FromBody] ApproveFriendshipInvitationCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }

        [HttpDelete("invitations")]
        public async Task<IActionResult> DeleteFriendshipInvitation([FromBody] DeleteFriendshipInvitationCommand command)
        {
            await _mediator.Send(command);
            return Ok();
        }
    }
}
