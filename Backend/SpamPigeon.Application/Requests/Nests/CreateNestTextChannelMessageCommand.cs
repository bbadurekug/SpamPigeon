using AutoMapper;
using FluentValidation;
using MediatR;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Requests.Nests
{
    public class CreateNestTextChannelMessageCommand : IRequest<long>
    {
        public long ChannelId { get; set; }
        public long AuthorId { get; set; }
        public string Content { get; set; }
        public DateTime? EditedAt { get; set; }
        public long? ReplyToMessageId { get; set; }
    }

    // TODO: Add validation and authorization
    public class CreateNestTextChannelMessageCommandValidator : AbstractValidator<CreateNestTextChannelMessageCommand>
    {
        public CreateNestTextChannelMessageCommandValidator()
        {
            
        }
    }

    public class CreateNestTextChannelMessageCommandHandler : IRequestHandler<CreateNestTextChannelMessageCommand, long>
    {
        private readonly IAppDbContext _dbContext;
        private readonly IMapper _mapper;

        public CreateNestTextChannelMessageCommandHandler(IAppDbContext dbContext, IMapper mapper)
        {
            _dbContext = dbContext;
            _mapper = mapper;
        }

        public async Task<long> Handle(CreateNestTextChannelMessageCommand request, CancellationToken cancellationToken)
        {
            var message = _mapper.Map<NestTextChannelMessage>(request);
            message.CreatedAt = DateTime.UtcNow;

            await _dbContext.NestTextChannelMessages.AddAsync(message);
            await _dbContext.SaveChangesAsync();

            return message.Id;
        }
    }
}
