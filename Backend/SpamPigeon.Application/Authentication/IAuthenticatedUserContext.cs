namespace SpamPigeon.Application.Authentication
{
    public interface IAuthenticatedUserContext
    {
        public bool IsAuthenticated { get; }
        public long? UserId { get; }

        public Task<bool> IsAdminLogged();
        public Task<bool> IsLoggedUserOrAdmin(params long?[] ids);
    }
}
