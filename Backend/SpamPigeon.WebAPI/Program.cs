using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SpamPigeon.Application.Common;
using SpamPigeon.Database;
using SpamPigeon.Database.Models;
using System;
using System.Reflection;

var builder = WebApplication.CreateBuilder(args);

// TODO: skonfiguruj pod https
// TODO: zrobiæ podzia³ na dev i prod

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
var applicationProjectAssembly = Assembly.Load("SpamPigeon.Application");

builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddControllers();
builder.Services.AddScoped<IAppDbContext, AppDbContext>();
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(applicationProjectAssembly));
builder.Services.AddAutoMapper(applicationProjectAssembly);
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddValidatorsFromAssembly(applicationProjectAssembly);
builder.Services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddCors(options => options.AddPolicy("AllowAll", policy => policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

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
            Errors = validationException.Errors.Select(x => new { x.PropertyName, x.ErrorMessage })
        });
    }
}));

app.Run();
