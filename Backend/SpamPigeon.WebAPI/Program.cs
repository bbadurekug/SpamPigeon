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

// TODO: skonfiguruj pod https
// TODO: zrobiæ podzia³ na dev i prod

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
var webApiProjectAssembly = Assembly.Load("SpamPigeon.WebAPI");
var applicationProjectAssembly = Assembly.Load("SpamPigeon.Application");

var authorizationConfig = builder.Configuration.GetSection("AuthorizationConfig").Get<AuthorizationConfig>();
builder.Services.AddSingleton(authorizationConfig);
builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddScoped<IAppDbContext, AppDbContext>();
builder.Services.AddControllers();
builder.Services.AddMediatR(cfg => 
{ 
    cfg.RegisterServicesFromAssembly(webApiProjectAssembly); 
    cfg.RegisterServicesFromAssembly(applicationProjectAssembly); 
});
builder.Services.AddAutoMapper(applicationProjectAssembly);
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<IAuthenticatedUserContext, AuthenticatedUserContext>();
builder.Services.AddValidatorsFromAssembly(applicationProjectAssembly);
builder.Services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
builder.Services.AddSignalR();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddCors(options => options.AddPolicy("AllowAll", policy => policy.SetIsOriginAllowed(origin => true).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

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
            if (context.Request.Cookies.ContainsKey("access-token-cookie"))
                context.Token = context.Request.Cookies["access-token-cookie"];

            return Task.CompletedTask;
        }
    };
});

var app = builder.Build();

app.UseCors("AllowAll");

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

//app.UseHttpsRedirection();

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
