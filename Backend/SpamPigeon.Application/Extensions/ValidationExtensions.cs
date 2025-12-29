using FluentValidation;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Extensions
{
    public static class ValidationExtensions
    {
        private const string _accessDeniedOrNotFoundMessage = "Access denied or not found";

        public static IRuleBuilderOptions<T, TProperty> WithAccessDeniedMessage<T, TProperty>(this IRuleBuilderOptions<T, TProperty> rule)
        {
            return rule.WithMessage(_accessDeniedOrNotFoundMessage);
        }

        public static void AddAccessDeniedFailure<T>(this ValidationContext<T> ctx)
        {
            ctx.AddFailure(_accessDeniedOrNotFoundMessage);
        }

        public static IRuleBuilderOptions<T, string> Base64String<T>(this IRuleBuilder<T, string> rule)
        {
            return rule.Must(value =>
            {
                if (string.IsNullOrWhiteSpace(value))
                    return false;

                try
                {
                    Convert.FromBase64String(value);
                    return true;
                }
                catch (FormatException)
                {
                    return false;
                }
            })
            .WithMessage("Invalid base64 text");
        }
    }
}
