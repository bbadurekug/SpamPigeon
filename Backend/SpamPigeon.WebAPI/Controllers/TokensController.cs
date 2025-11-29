using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Application.Requests.Tokens;

namespace SpamPigeon.WebAPI.Controllers
{
    [Route("api/tokens")]
    [ApiController]
    public class TokensController : ControllerBase
    {
        private readonly IMediator _mediator;

        public TokensController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [AllowAnonymous]
        [HttpPost]
        public async Task<IActionResult> CreateToken([FromBody] CreateTokenCommand command)
        {
            var userId = await _mediator.Send(command);
            return Ok(new { userId });
        }

        [Authorize]
        [HttpDelete]
        public async Task<IActionResult> DeleteToken()
        {
            await _mediator.Send(new DeleteTokenCommand());
            return Ok();
        }
    }
}
