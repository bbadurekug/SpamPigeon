using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;
using SpamPigeon.Application.Notifications;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class DeleteNestTextChannelMessageCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeleteNestTextChannelMessageCommandValidator : AbstractValidator<DeleteNestTextChannelMessageCommand>
    {
        public DeleteNestTextChannelMessageCommandValidator(IAppDbContext dbContext, IAuthenticatedUserContext userContext)
        {
            RuleFor(x => x)
                .CustomAsync(async (command, ctx, _) =>
                {
                    var authorId = await dbContext.NestTextChannelMessages
                        .Where(x => x.Id == command.Id)
                        .Select(x => (long?)x.AuthorId)
                        .FirstOrDefaultAsync();

                    if (authorId is null)
                    {
                        ctx.AddAccessDeniedFailure();
                        return;
                    }

                    var authPassed = await userContext.IsLoggedUserOrAdmin(authorId);
                    if (!authPassed)
                        ctx.AddAccessDeniedFailure();
                });
        }
    }

    public class DeleteNestTextChannelMessageCommandHandler : IRequestHandler<DeleteNestTextChannelMessageCommand>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMediator _mediator;

        public DeleteNestTextChannelMessageCommandHandler(IAppDbContext dbContext, IMediator mediator)
        {
            _dbContext = dbContext;
            _mediator = mediator;
        }

        public async Task Handle(DeleteNestTextChannelMessageCommand request, CancellationToken cancellationToken)
        {
            var message = await _dbContext.NestTextChannelMessages.FindAsync(request.Id);

            var nestMembers = await _dbContext.Nests.Where(x => x.TextChannels.Any(y => y.Id == message.ChannelId))
                .Select(x => x.Members.Select(y => y.UserId).ToArray())
                .FirstAsync();

            _dbContext.NestTextChannelMessages.Remove(message);
            await _dbContext.SaveChangesAsync();

            await _mediator.Publish(new RequestResultNotification("NestUserMessageDeleted", nestMembers, new { MessageOldId = message.Id }));
        }
    }
}
