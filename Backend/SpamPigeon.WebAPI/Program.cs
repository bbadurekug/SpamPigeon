using Amazon.S3;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using SpamPigeon.Application.Authentication;
using SpamPigeon.Application.Common;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using SpamPigeon.WebAPI;
using SpamPigeon.WebAPI.Authentication;
using SpamPigeon.WebAPI.Hubs;
using System;
using System.Reflection;
using System.Text;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("appconfig.json", optional: false, reloadOnChange: true);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
var currentProjectAssembly = typeof(Program).Assembly;
var applicationProjectAssembly = typeof(AuthorizationConfig).Assembly;
const string defaultCorsPolicyName = "AllowAll";

var authorizationConfig = builder.Configuration.GetSection("AuthorizationConfig").Get<AuthorizationConfig>();
builder.Services.AddSingleton(authorizationConfig);

builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddScoped<IAppDbContext, AppDbContext>();

builder.Services.AddControllers();
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssemblies(currentProjectAssembly, applicationProjectAssembly));
builder.Services.AddValidatorsFromAssembly(applicationProjectAssembly);
builder.Services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
builder.Services.AddAutoMapper(applicationProjectAssembly);

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

builder.Services.AddHttpContextAccessor();
builder.Services.AddHttpClient();
builder.Services.AddScoped<IAuthenticatedUserContext, AuthenticatedUserContext>();
builder.Services.AddSignalR();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options => options.AddPolicy(defaultCorsPolicyName, policy => policy.SetIsOriginAllowed(origin => true)
    .AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(cfg =>
{
    cfg.SaveToken = true;
    cfg.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = authorizationConfig.JWTIssuer,
        ValidAudience = authorizationConfig.JWTAudience,
        ClockSkew = TimeSpan.Zero,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(authorizationConfig.JWTKey))
    };
    cfg.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            if (context.Request.Cookies.ContainsKey(authorizationConfig.TokenCookieName))
                context.Token = context.Request.Cookies[authorizationConfig.TokenCookieName];

            return Task.CompletedTask;
        }
    };
});

builder.Services.AddSingleton<IAmazonS3>(sp =>
{
    var config = new AmazonS3Config
    {
        ServiceURL = "http://localhost:8333",
        ForcePathStyle = true,
        UseHttp = true
    };

    return new AmazonS3Client("anyAccessKey", "anySecretKey", config);
});

var app = builder.Build();

app.UseCors(defaultCorsPolicyName);

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();

    app.MapGet("/", context =>
    {
        context.Response.Redirect("/swagger");
        return Task.CompletedTask;
    });
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.UseExceptionHandler(a => a.Run(async context =>
{
    var exception = context.Features.Get<IExceptionHandlerPathFeature>()?.Error;
    if (exception is ValidationException validationException)
    {
        context.Response.StatusCode = 400;
        await context.Response.WriteAsJsonAsync(new
        {
            Errors = validationException.Errors.Select(x => new { x.PropertyName, x.ErrorMessage, x.ErrorCode })
        });
    }
}));

app.MapHub<AppHub>("api/listing/notifications");

app.Run();
