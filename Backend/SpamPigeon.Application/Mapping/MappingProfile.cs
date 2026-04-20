using AutoMapper;
using SpamPigeon.Application.DTOs.Friendships;
using SpamPigeon.Application.DTOs.Nests;
using SpamPigeon.Application.DTOs.PrivateChats;
using SpamPigeon.Application.DTOs.Users;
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
            CreateMap<User, UserDTO>();
            CreateMap<CreateUserCommand, User>();
            CreateMap<UpdateUserCommand, User>();

            CreateMap<FriendshipInvitation, FriendshipInvitationDTO>();
            CreateMap<Friendship, FriendshipDTO>();

            CreateMap<CreatePrivateChatCommand, PrivateChat>();
            CreateMap<PrivateChat, PrivateChatDTO>();
            CreateMap<PrivateChatMessage, PrivateChatMessageDTO>();
            CreateMap<PrivateChatMessageFile, PrivateChatMessageFileDTO>();
            CreateMap<InitPrivateChatMessageDTO, PrivateChatMessage>();
            CreateMap<CreatePrivateChatMessageCommand, PrivateChatMessage>();
            CreateMap<UpdatePrivateChatMessageCommand, PrivateChatMessage>()
                .ForMember(dest => dest.Files, opt => opt.Ignore());

            CreateMap<Nest, NestPreviewDTO>();
            CreateMap<Nest, NestDTO>();
            CreateMap<NestUser, NestUserPreviewDTO>();
            CreateMap<NestUser, NestUserDTO>();
            CreateMap<NestTextChannel, NestTextChannelDTO>();
            CreateMap<NestTextChannel, NestTextChannelPreviewDTO>();
            CreateMap<NestTextChannelMessage, NestTextChannelMessageDTO>();
            CreateMap<NestTextChannelMessageFile, NestTextChannelMessageFileDTO>();
            CreateMap<NestVoiceChannel, NestVoiceChannelDTO>();
            CreateMap<CreateNestCommand, Nest>();
            CreateMap<UpdateNestCommand, Nest>();
            CreateMap<CreateNestVoiceChannelCommand, NestVoiceChannel>();
            CreateMap<UpdateNestVoiceChannelCommand, NestVoiceChannel>();
            CreateMap<CreateNestTextChannelCommand, NestTextChannel>();
            CreateMap<UpdateNestTextChannelCommand, NestTextChannel>();
            CreateMap<CreateNestTextChannelMessageCommand, NestTextChannelMessage>();
            CreateMap<UpdateNestTextChannelMessageCommand, NestTextChannelMessage>()
                .ForMember(dest => dest.Files, opt => opt.Ignore());
        }
    }
}
