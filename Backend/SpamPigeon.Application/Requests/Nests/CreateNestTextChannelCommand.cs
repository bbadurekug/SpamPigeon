using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Application.Notifications;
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
        private readonly IMediator _mediator;

        public CreateNestTextChannelCommandHandler(IAppDbContext dbContext, IMapper mapper, IMediator mediator)
        {
            _dbContext = dbContext;
            _mapper = mapper;
            _mediator = mediator;
        }

        public async Task<long> Handle(CreateNestTextChannelCommand request, CancellationToken cancellationToken)
        {
            var channel = _mapper.Map<NestTextChannel>(request);
            await _dbContext.NestTextChannels.AddAsync(channel);
            await _dbContext.SaveChangesAsync();

            var nestMembers = await _dbContext.Nests.Where(x => x.Id == request.NestId)
                .Select(x => x.Members.Select(y => y.UserId).ToArray())
                .FirstAsync();

            var notificationData = new
            {
                ChannelId = channel.Id,
                channel.NestId,
                channel.Name
            };
            await _mediator.Publish(new RequestResultNotification("NestTextChannelCreated", nestMembers, notificationData));

            return channel.Id;
        }
    }
}
