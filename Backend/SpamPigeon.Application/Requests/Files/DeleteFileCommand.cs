using Amazon.S3;
using Amazon.S3.Model;
using FluentValidation;
using MediatR;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Extensions;

namespace SpamPigeon.Application.Requests.Files;

public class DeleteFileCommand : IRequest
{
    public string FilePath { get; set; }
}

public class DeleteFileCommandValidator : AbstractValidator<DeleteFileCommand>
{
    public DeleteFileCommandValidator(IAuthenticatedUserContext userContext)
    {
        RuleFor(x => x.FilePath)
            .NotEmpty()
            .MustAsync(async (path, _) =>
            {
                var cleanPath = path.StartsWith("buckets/") ? path.Substring(8) : path;
                var parts = cleanPath.Split('/');
                if (parts.Length < 2) return false;

                string ownerIdFromPath = parts[1];
                return await userContext.IsLoggedUserOrAdmin(long.Parse(ownerIdFromPath));
            })
            .WithAccessDeniedMessage();
    }
}

public class DeleteFileCommandHandler : IRequestHandler<DeleteFileCommand>
{
    private readonly IAmazonS3 _s3Client;

    public DeleteFileCommandHandler(IAmazonS3 s3Client)
    {
        _s3Client = s3Client;
    }

    public async Task Handle(DeleteFileCommand request, CancellationToken cancellationToken)
    {
        var cleanPath = request.FilePath.StartsWith("buckets/") ? request.FilePath.Substring(8) : request.FilePath;
        var parts = cleanPath.Split('/', 2);

        await _s3Client.DeleteObjectAsync(new DeleteObjectRequest
        {
            BucketName = parts[0],
            Key = parts[1]
        }, cancellationToken);
    }
}
