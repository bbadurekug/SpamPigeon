using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Application.Requests.Files;

namespace SpamPigeon.WebAPI.Controllers;

[ApiController]
[Route("api/files")]
[Authorize]
public class FilesController : ControllerBase
{
    private readonly IMediator _mediator;

    public FilesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("presigned-url")]
    public async Task<IActionResult> GetPresignedUrl([FromBody] GetPresignedUrlCommand command)
    {
        var result = await _mediator.Send(command);
        return Ok(result);
    }

    [HttpDelete("{**filePath}")]
    public async Task<IActionResult> DeleteFile(string filePath)
    {
        await _mediator.Send(new DeleteFileCommand { FilePath = filePath });
        return NoContent();
    }
}