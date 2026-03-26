using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class GetPrivateChatMessageQuery : IRequest<PrivateChatMessageDTO>
    {
        public long Id { get; set; }
    }

    public class GetPrivateChatMessageQueryValidator : AbstractValidator<GetPrivateChatMessageQuery>
    {
        public GetPrivateChatMessageQueryValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (query, ctx, _) =>
                {
                    var usersIds = await dbContext.PrivateChats
                        .Where(x => x.Messages.Any(y => y.Id == query.Id))
                        .Select(x => new { x.User1Id, x.User2Id })
                        .FirstOrDefaultAsync();

                    if (usersIds is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authorizationPassed = await userContext.IsLoggedUserOrAdmin(usersIds.User1Id, usersIds.User2Id);
                    if (!authorizationPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class GetPrivateChatMessageQueryHandler : IRequestHandler<GetPrivateChatMessageQuery, PrivateChatMessageDTO>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;
        private readonly IHttpClientFactory _httpClientFactory;

        public GetPrivateChatMessageQueryHandler(IAppDbContext dbContext, IMapper mapper, IHttpClientFactory httpClientFactory)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _httpClientFactory = httpClientFactory;
        }

        public async Task<PrivateChatMessageDTO> Handle(GetPrivateChatMessageQuery request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.PrivateChatMessages
                .AsNoTracking()
                .Include(x => x.Files)
                .FirstAsync(x => x.Id == request.Id);

            var dtos = _mapper.Map<PrivateChatMessageDTO>(message);

            var client = _httpClientFactory.CreateClient();

            foreach (var fileDto in dtos.Files)
            {
                try
                {
                    var seaweedResponse = await client.GetAsync(fileDto.FilePath);
                    if (!seaweedResponse.IsSuccessStatusCode)
                        throw new Exception("[API LOG] Seaweed failed, check docker logs");

                    var fileBytes = await seaweedResponse.Content.ReadAsByteArrayAsync();

                    fileDto.FilePath = Convert.ToBase64String(fileBytes); // replace path by base64 for testing of seaweed endpoint
                }
                catch (Exception ex) 
                {
                    throw new Exception(ex.Message + "\n[API ADDED INFO] check seaweed docker config", ex.InnerException);
                }
            }
            
            return dtos;
        }
    }
}
