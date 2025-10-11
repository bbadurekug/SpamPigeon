using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;

namespace SpamPigeon.WebAPI.Controllers
{
    [Route("api/test-connection")]
    [ApiController]
    public class TestConnectionController : ControllerBase
    {
        private readonly IAppDbContext _dbContext;

        public TestConnectionController(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        [HttpGet("normal-text")]
        public IActionResult GetNormalText()
        {
            return Ok("test connection passed");
        }

        [HttpPost("db-test")]
        public async Task<IActionResult> GetDatabaseTest()
        {
            var testEntity = new Test { SomeValue = $"test {DateTime.Now}" };
            await _dbContext.Tests.AddAsync(testEntity);
            await _dbContext.SaveChangesAsync();

            return Ok(testEntity);
        }
    }
}
