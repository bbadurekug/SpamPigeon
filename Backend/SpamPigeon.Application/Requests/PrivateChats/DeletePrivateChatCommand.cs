using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Database;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.PrivateChats
{
    public class DeletePrivateChatCommand : IRequest
    {
        public long Id { get; set; }
    }

    public class DeletePrivateChatCommandValidator : AbstractValidator<DeletePrivateChatCommand>
    {
        public DeletePrivateChatCommandValidator(IAppDbContext dbContext) 
        {
            RuleFor(x => x.Id)
                .MustAsync(async (id, _) => await dbContext.PrivateChats.AnyAsync(x => x.Id == id))
                .WithMessage("Private chat does not exist");
        }
    }

    public class DeletePrivateChatCommandHandler : IRequestHandler<DeletePrivateChatCommand>
    {
        private readonly IAppDbContext _dbContext;

        public DeletePrivateChatCommandHandler(IAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task Handle(DeletePrivateChatCommand request, CancellationToken cancellationToken)
        {
            var chat = await _dbContext.PrivateChats.FindAsync(request.Id);
            _dbContext.PrivateChats.Remove(chat);
            await _dbContext.SaveChangesAsync();
        }
    }
}
