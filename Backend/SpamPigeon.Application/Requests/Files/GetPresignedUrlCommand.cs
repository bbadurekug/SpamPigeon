using Amazon.S3;
using Amazon.S3.Model;
using FluentValidation;
using MediatR;
using SpamPigeon.Application.Authentication;

namespace SpamPigeon.Application.Requests.Files;

public record PresignedUrlResponse(string Url, string FilePath);

public class GetPresignedUrlCommand : IRequest<PresignedUrlResponse>
{
    public string FileName { get; set; }
    public string ContentType { get; set; }
    public string Type { get; set; }
    public int? Id1 { get; set; }
    public int? Id2 { get; set; }
}

public class GetPresignedUrlCommandValidator : AbstractValidator<GetPresignedUrlCommand>
{
    public GetPresignedUrlCommandValidator()
    {
        RuleFor(x => x.FileName).NotEmpty();
        RuleFor(x => x.Type).Must(t => new[] { "private-chat", "nests", "user-profile-pictures", "nest-pictures" }.Contains(t))
            .WithMessage("Unsupported file type");
    }
}

public class GetPresignedUrlCommandHandler : IRequestHandler<GetPresignedUrlCommand, PresignedUrlResponse>
{
    private readonly IAmazonS3 _s3Client;
    private readonly IAuthenticatedUserContext _userContext;

    public GetPresignedUrlCommandHandler(IAmazonS3 s3Client, IAuthenticatedUserContext userContext)
    {
        _s3Client = s3Client;
        _userContext = userContext;
    }

    public async Task<PresignedUrlResponse> Handle(GetPresignedUrlCommand request, CancellationToken cancellationToken)
    {
        string guid = Guid.NewGuid().ToString();
        long currentUserId = _userContext.UserId ?? throw new UnauthorizedAccessException();
        string safeFileName = request.FileName.Replace(" ", "-");

        string key = request.Type switch
        {
            "private-chat" => $"{currentUserId}/{request.Id1}/user/{request.Id2}/{guid}/{safeFileName}",
            "nests" => $"{currentUserId}/{request.Id1}/text-channels/{request.Id2}/user/{guid}/{safeFileName}",
            "user-profile-pictures" => $"{currentUserId}/{request.Id1}/{guid}/{safeFileName}",
            "nest-pictures" => $"{currentUserId}/{request.Id1}/{guid}/{safeFileName}",
            _ => throw new ArgumentException("Invalid bucket type")
        };

        var s3Request = new GetPreSignedUrlRequest
        {
            BucketName = request.Type,
            Key = key,
            Verb = HttpVerb.PUT,
            Expires = DateTime.UtcNow.AddMinutes(15),
            ContentType = request.ContentType
        };

        var url = await _s3Client.GetPreSignedURLAsync(s3Request);

        if (url.StartsWith("https://"))
        {
            url = url.Replace("https://", "http://");
        }

        return new PresignedUrlResponse(url, $"buckets/{request.Type}/{key}");
    }
}