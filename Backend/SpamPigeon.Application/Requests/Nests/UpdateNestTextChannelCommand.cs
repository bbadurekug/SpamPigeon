using AutoMapper;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class UpdateNestTextChannelCommand : IRequest
    {
        public long Id { get; set; }
        //public long NestId { get; set; } // TODO: to ma sens?
        public string Name { get; set; }
    }

    public class UpdateNestTextChannelCommandValidator : AbstractValidator<UpdateNestTextChannelCommand>
    {
        public UpdateNestTextChannelCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var nestPreview = await dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == command.Id))
                        .Select(x => new
                        {
                            x.OwnerId,
                            ChannelsNames = x.TextChannels.Select(y => y.Name).ToArray(),
                            UpdatedChannelCurrentName = x.TextChannels.Where(y => y.Id == command.Id).Select(y => y.Name).FirstOrDefault(),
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

                    if (command.Name != nestPreview.UpdatedChannelCurrentName && nestPreview.ChannelsNames.Contains(command.Name))
                        ctx.AddFailure("Nest just has text channel with provided name");
                });
        }
    }

    public class UpdateNestTextChannelCommandHandler : IRequestHandler<UpdateNestTextChannelCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public UpdateNestTextChannelCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task Handle(UpdateNestTextChannelCommand request, CancellationToken cancellationToken)
        {
            var channel = await _dbContext.NestTextChannels.FindAsync(request.Id);
            _mapper.Map(request, channel);
            await _dbContext.SaveChangesAsync();
        }
    }
}
