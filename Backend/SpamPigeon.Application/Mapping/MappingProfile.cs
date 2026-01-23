using AutoMapper;
using SpamPigeon.Application.DTOs.Friendships;
using SpamPigeon.Application.DTOs.Nests;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Application.DTOs.Users;
using SpamPigeon.Application.Notifications.PrivateChats.ResultDTOs;
using SpamPigeon.Application.Requests.Friendships;
using SpamPigeon.Application.Requests.Nests;
using SpamPigeon.Application.Requests.PrivateChats;
using SpamPigeon.Application.Requests.Users;
using SpamPigeon.Database.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SpamPigeon.Application.Mapping
{
    internal class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<CreateUserCommand, User>();
            CreateMap<User, UserPreviewDTO>();
            CreateMap<User, UserDTO>();

            CreateMap<FriendshipInvitation, FriendshipInvitationDTO>();
            CreateMap<Friendship, FriendshipDTO>();

            CreateMap<CreatePrivateChatCommand, PrivateChat>();
            CreateMap<PrivateChat, PrivateChatDTO>();
            CreateMap<PrivateChatMessage, PrivateChatMessageDTO>();
            CreateMap<InitPrivateChatMessageDTO, PrivateChatMessage>();
            CreateMap<CreatePrivateChatMessageCommand, PrivateChatMessage>();
            CreateMap<UpdatePrivateChatMessageCommand, PrivateChatMessage>();

            CreateMap<Nest, NestPreviewDTO>();
            CreateMap<Nest, NestDTO>();
            CreateMap<NestUser, NestUserPreviewDTO>();
            CreateMap<NestUser, NestUserDTO>();
            CreateMap<NestTextChannel, NestTextChannelDTO>();
            CreateMap<NestTextChannel, NestTextChannelPreviewDTO>();
            CreateMap<NestTextChannelMessage, NestTextChannelMessageDTO>();
            CreateMap<CreateNestCommand, Nest>();
            CreateMap<UpdateNestCommand, Nest>();
            CreateMap<CreateNestTextChannelCommand, NestTextChannel>();
            CreateMap<UpdateNestTextChannelCommand, NestTextChannel>();
            CreateMap<CreateNestTextChannelMessageCommand, NestTextChannelMessage>();
            CreateMap<UpdateNestTextChannelMessageCommand, NestTextChannelMessage>();

            CreateMap<PrivateChatMessage, PrivateChatMessageCreatedNotificationResultDTO>();
        }
    }
}
