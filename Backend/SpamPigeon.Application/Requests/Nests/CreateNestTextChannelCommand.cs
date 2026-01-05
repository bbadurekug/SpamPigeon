using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class CreateNestTextChannelCommand : IRequest<long>
    {
        public long NestId { get; set; }
        public string Name { get; set; }
    }

    public class CreateNestTextChannelCommandValidator : AbstractValidator<CreateNestTextChannelCommand>
    {
        public CreateNestTextChannelCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var nestPreview = await dbContext.Nests.Where(x => x.Id == command.NestId)
                        .Select(x => new
                        {
                            ChannelsNames = x.TextChannels.Select(y => y.Name).ToList(),
                            x.OwnerId
                        })
                        .FirstOrDefaultAsync();

                    if (nestPreview is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(nestPreview.OwnerId);
                    if (!authPassed)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    if (string.IsNullOrWhiteSpace(command.Name))
                    {
                        ctx.AddFailure("Name cannot be empty");
                        return;
                    }

                    if (nestPreview.ChannelsNames.Contains(command.Name)) 
                        ctx.AddFailure("Nest just has text channel with provided name");
                });
        }
    }

    public class CreateNestTextChannelCommandHandler : IRequestHandler<CreateNestTextChannelCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public CreateNestTextChannelCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<long> Handle(CreateNestTextChannelCommand request, CancellationToken cancellationToken)
        {
            var channel = _mapper.Map<NestTextChannel>(request);
            await _dbContext.NestTextChannels.AddAsync(channel);
            await _dbContext.SaveChangesAsync();

            return channel.Id;
        }
    }
}
