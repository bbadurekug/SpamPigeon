const jsonServer = require('json-server');
const path = require('path');
const crypto = require('crypto');
const { channel } = require('diagnostics_channel');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

server.use(jsonServer.bodyParser);
server.use(middlewares);

//GLOBALNE OPÓŹNIENIE – 0.5s
server.use((req, res, next) => {
  setTimeout(() => {
    next()
  }, 500) });

// Endpoint /api/tokens
server.post('/api/tokens', (req, res) => {
  const { login, password } = req.body;

  const user = router.db.get('users').find({ nick: login, passwordHash: password }).value();

  if (user) {
    res.jsonp({
      token: 'fake-jwt-token-' + user.nick,
      userId: user.id
    })
  } else {
    res.status(400).jsonp({ error: 'Bad request' });
  }
});

// Endpoint /api/users/:id

server.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id, 10);

  const user = router.db.get('users').find({id: userId}).value();

  if (!user) {
    return res.status(400).jsonp({ error: 'User not found' });
  }

  res.jsonp(user);
})

// Endpoint GET /api/users/:id/settings
server.get('/api/users/:id/settings', (req, res) => {
  const userId = parseInt(req.params.id, 10);

  const user = router.db.get('users').find({id: userId}).value();

  if (!user) {
    return res.status(400).jsonp({ error: 'User not found' });
  }

  const userSettings = router.db.get('settings')
    .filter(settings => settings.OwnerId === userId)
    .value();

  console.log('User Settings:', userSettings);

  if (!userSettings || userSettings.length === 0) {
    return res.status(400).jsonp({ error: 'No settings for this user found' });
  }

  res.jsonp(userSettings);
});

// Endpoint PUT /api/users/:id/settings

server.put('/api/users/:id/settings', (req, res) => {
  const updatedSettings = req.body;
  const settingsId = parseInt(req.params.id, 10);

  const settings = router.db.get('settings').find({ Id: settingsId }).value();

  if (!settings) {
    return res.status(400).jsonp({ error: 'Settings not found' });
  }

  router.db.get('settings')
    .find({ Id: settingsId })
    .assign(updatedSettings)
    .write();

  console.log('New user Settings:', updatedSettings);

  return res.jsonp(updatedSettings);
});

// Endpoint /api/nests
server.get('/api/nests', (req, res) => {
  const ownerId = parseInt(req.query.ownerId, 10);
  const memberId = parseInt(req.query.memberId, 10);

  if (!ownerId && !memberId) {
    return res.status(400).jsonp({error: "Missing parameters"})
  }

  const nests = router.db.get('nests').value();
  const nestsUsers = router.db.get('nestsUsers').value();
  const textChannels = router.db.get('textChannels').value();

  const filteredNests = nests.filter(nest => {
    const ownerMatch = !ownerId || nest.OwnerId === ownerId;
    const memberMatch = !memberId || nestsUsers.some(u => u.NestId === nest.Id && u.MemberId === memberId);
    return ownerMatch && memberMatch
  });

  const result = filteredNests.map(nest => {
    const members = nestsUsers.filter(user => user.NestId === nest.Id)
      .map(user => ({
        NestId: user.NestId,
        UserId: user.MemberId,
        JoinedAt: user.JoinedAt
      }));

    const channels = textChannels.filter(channel => channel.NestId === nest.Id)
      .map(channel => ({
        Id: channel.Id,
        NestId: channel.NestId,
        Name: channel.Name
      }));

      return {
        ...nest,
        Members: members,
        TextChannels: channels
      }
  });

  res.jsonp(result);
});

server.post('/api/nests', (req, res) => {
  const { name, ownerId, imageData } = req.body;

  const nests = router.db.get('nests').value();
  const newNestId = (nests.length ? Math.max(...nests.map(n => n.Id)) : 0) + 1;
  const channels = router.db.get('textChannels').value();
  const newChannelId = (channels.length ? Math.max(...channels.map(c => c.Id)) : 0) + 1;
  const joinCode = crypto.randomUUID().slice(0, 6);
  const createdAt = new Date().toISOString();

  const newNest = {
    Id: newNestId,
    Name: name,
    OwnerId: ownerId,
    ImageData: imageData,
    JoinCode: joinCode
  }

  const newNestUser = {
    NestId: newNestId,
    MemberId: ownerId,
    JoinedAt: createdAt
  }

  const newTextChannel = {
    Id: newChannelId,
    NestId: newNestId,
    Name: "general",
  }

  router.db.get('nests').push(newNest).write();
  router.db.get('nestsUsers').push(newNestUser).write();
  router.db.get('textChannels').push(newTextChannel).write();

  res.status(201).jsonp({
    ...newNest,
    Members: [
      {
        NestId: newNestId,
        UserId: ownerId,
        JoinedAt: createdAt
      }
    ]
  });
});

server.put('/api/nests/', (req, res) => {
  const { id, name, ownerId, imageData } = req.body;

  const nest = router.db.get('nests').find({ Id: id }).value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' })
  }

  if (name !== undefined) nest.Name = name;
  if (ownerId !== undefined) nest.OwnerId = ownerId;
  if (imageData !== undefined) nest.ImageData = imageData;

  router.db.get('nests').find({ Id: id }).assign(nest).write();

  res.jsonp(nest);
});

server.get('/api/nests/:id', (req, res) => {
  const nestId = parseInt(req.params.id, 10);

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests').find({ Id: nestId }).value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const nestsUsers = router.db.get('nestsUsers').value();
  const textChannels = router.db.get('textChannels').value();

  const members = nestsUsers
    .filter(u => u.NestId === nestId)
    .map(u => ({
      NestId: u.NestId,
      UserId: u.MemberId,
      JoinedAt: u.JoinedAt
    }));

  const channels = textChannels
    .filter(c => c.NestId === nestId)
    .map(c => ({
      Id: c.Id,
      NestId: c.NestId,
      Name: c.Name
    }));

  res.jsonp({
    ...nest,
    Members: members,
    TextChannels: channels
  });

});

server.delete('/api/nests/:nestId', (req, res) => {
  const nestId = parseInt(req.params.nestId, 10);

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ Id: nestId })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  router.db.get('nests')
    .remove({ Id: nestId })
    .write();

  router.db.get('nestsUsers')
    .remove({ NestId: nestId })
    .write();

  router.db.get('textChannels')
    .remove({ NestId: nestId })
    .write()

  res.status(200).send()
});

server.post('/api/nests/users', (req, res) => {
  const { userId, joinCode } = req.body;

  if (!joinCode || Number.isNaN(userId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ JoinCode: joinCode })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const existingMember = router.db.get('nestsUsers')
    .find({ NestId: nest.Id, MemberId: userId })
    .value();

  if (existingMember) {
    return res.status(400).jsonp({ error: 'Already a member' });
  }

  const newMember = {
    MemberId: userId,
    NestId: nest.Id,
    JoinedAt: new Date().toISOString()
  }

  router.db.get('nestsUsers').push(newMember).write();

  res.status(200).jsonp(newMember);
});

// Z jakiegoś powodu json-server nigdy nie chce go wykonać mimo, że request jest wysyłany dobrze
server.delete('/api/nests/users', (req, res) => {
  const { nestId, userId } = req.body;
  const membership = router.db.get('nestsUsers').find({ NestId: nestId, MemberId: userId}).value();

  if (!membership) {
    return res.status(400).jsonp({ error: 'Not a member!' });
  }

  router.db.get('nestsUsers').remove({ NestId: nestId, MemberId: userId }).write();

  res.status(204).send();
});



server.post('/api/nests/text-channels', (req, res) => {
  const { nestId, name } = req.body;

  const channels = router.db.get('textChannels').value();
  const newChannelId = (channels.length ? Math.max(...channels.map(c => c.Id)) : 0) + 1;

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ Id: nestId })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const newChannel = {
    Id: newChannelId,
    NestId: nestId,
    Name: name,
  }

  router.db.get('textChannels').push(newChannel).write();

  res.status(200).jsonp(newChannel);
});

server.put('/api/nests/text-channels', (req, res) => {
  const { id, name } = req.body;

  const channel = router.db.get('textChannels').find({ Id: id }).value();

  if (!channel) {
    return res.status(404).jsonp({ error: 'Channel not found' })
  }

  if (name !== undefined) channel.Name = name;

  router.db.get('textChannels').find({ Id: id }).assign(channel).write();

  res.jsonp(channel);
});

server.get('/api/nests/text-channels/:id', (req, res) => {
  const channelId = parseInt(req.params.id, 10);

  if (Number.isNaN(channelId)) {
    return res.status(400).jsonp('Missing parameter')
  }

  const channel = router.db.get('textChannels').find({ Id: channelId }).value();

  if (!channel) {
    return res.status(400).jsonp('Channel not found')
  }

  res.jsonp(channel);
});

server.delete('/api/nests/text-channels/:id', (req, res) => {
  const channelId = parseInt(req.params.id, 10);

  if (Number.isNaN(channelId)) {
    return res.status(400).jsonp('Missing parameter')
  }

  const channel = router.db.get('textChannels').find({ Id: channelId }).value();

  if (!channel) {
    return res.status(400).jsonp('Channel not found')
  }

  router.db.get('textChannels').remove({ Id: channelId }).write();

  res.status(204).send();
})

// Endpoint /api/private-chats

server.get('/api/private-chats/messages/:id', (req, res) => {
  const privateChatId = parseInt(req.params.id, 10);

  if (!privateChatId) {
    return res.status(400).jsonp({error: "Missing parameter: Id"});
  }

  const privateChat = router.db.get('privateChat')
    .find(privateChat => privateChat.Id === privateChatId)
    .value();

  if (!privateChat) {
    return res.status(404).jsonp({error: "Private chat not found!"});
  }

  res.json(privateChat.Messages);
});

server.post('/api/private-chats/messages', (req, res ) => {
  const { privateChatId, authorId, content, replyToMessageId } = req.body;

  if (!privateChatId) {
    return res.status(400).jsonp({error: "Missing parameter: PrivateChatId"});
  }

  const privateChat = router.db.get('privateChat')
    .find(privateChat => privateChat.Id === privateChatId)
    .value()

  if (!privateChat) {
    return res.status(400).jsonp({error: "Private chat not found"});
  }

  const newMessageId = (privateChat.Messages.length ? Math.max(...privateChat.Messages.map(m => m.Id)) : 0) + 1;

  const newMessage = {
    Id : newMessageId,
    AuthorId : authorId,
    Content : content,
    CreatedAt : new Date().toISOString(),
    EditedAt : null,
    ReplyToMessageId : replyToMessageId
  };

  router.db.get('privateChat').find({ Id: privateChatId }).get('Messages').push(newMessage).write();

  res.status(200).jsonp({ messageID : newMessageId});
});

server.put('/api/private-chats/messages', (req, res ) => {
  const { id, privateChatId, content } = req.body;

  if (!id) {
    return res.status(400).jsonp({error: "Missing parameter: Id"});
  }

  if (!privateChatId) {
    return res.status(400).jsonp({error: "Missing parameter: PrivateChatId"});
  }

  const privateChat = router.db.get('privateChat')
    .find(privateChat => privateChat.Id === privateChatId)
    .value()

  const privateChatMessage = privateChat.Messages.find(m => m.Id === id);

  if (privateChatMessage) {
    privateChatMessage.Content = content;
    privateChatMessage.EditedAt = new Date().toISOString();
    router.db.write();
    res.status(200).jsonp({ messageID : id});
  } else {
    return res.status(400).jsonp({error: "Chat message not found"});
  }
  
});

server.delete('/api/private-chats/messages', (req, res ) => {
  const { id, privateChatId } = req.body;

  if (!id) {
    return res.status(400).jsonp({error: "Missing parameter: Id"});
  }

  if (!privateChatId) {
    return res.status(400).jsonp({error: "Missing parameter: PrivateChatId"});
  }

  const privateChat = router.db.get('privateChat')
    .find(privateChat => privateChat.Id === privateChatId)
    .value()

  privateChat.Messages = privateChat.Messages.filter(m => m.Id !== id);

  router.db.write();

  return res.status(200).jsonp({ messageID : id});

});
  


//Endpoint /api/friendships/invitations
server.post('/api/friendships/invitations', (req, res) => {
  const { senderId, receiverNick } = req.body;

  const receiver = router.db.get('users').find({nick: receiverNick}).value();
  const receiverId = receiver.id;

  const newInvitation = {
    senderId,
    receiverId,
  }

  router.db.get('invitations').push(newInvitation).write();

  res.status(200).jsonp(newInvitation);

});

server.delete('/api/friendships/invitations', (req, res) => {

  const { senderId, receiverId } = req.body;


  const invitation = router.db
    .get('invitations')
    .find({ senderId, receiverId })
    .value();

  if (!invitation) {
    return res.status(404).jsonp({ message: 'Invitation not found' });
  }

  router.db
    .get('invitations')
    .remove({ senderId, receiverId })
    .write();

  res.status(204).send();

});

server.get('/api/friendships/invitations', (req, res) => {
  const receiverId = parseInt(req.query.receiverId, 10);

  if (!receiverId) {
    return res.status(400).jsonp({error: "Missing ReceiverId parameter"});
  }

  const receiverInvitations = router.db.get('invitations')
    .filter(invitation => invitation.receiverId === receiverId)
    .value();


  res.jsonp(receiverInvitations);

});

//Endpoint /api/friendships/invitations/approval
server.post('/api/friendships/invitations/approval', (req, res) => {
  const { senderId, receiverId }= req.body;
  const invitation = router.db
    .get('invitations')
    .find({ senderId, receiverId })
    .value();

  if (!invitation) {
    return res.status(400).jsonp({error: "Invitation not found"});
  }

  const friendships = router.db.get('friendships').value();
  const newId = (friendships.length ? Math.max(...friendships.map(i => i.id)) : 0) + 1;

  const newFriendship = {
      id: newId,
      userId: receiverId,
      friendId: senderId
  }


  router.db.get('friendships').push(newFriendship).write();

  router.db.get('invitations').remove({ senderId, receiverId}).write();

  res.status(200).jsonp(newFriendship);
})

//Endpoint /api/friendships
server.get('/api/friendships', (req, res) => {
  const userId = parseInt(req.query.userId, 10);

  if (!userId) {
    return res.status(400).jsonp({error: "Missing UserId parameter"});
  }

  const userFriendships = router.db.get('friendships')
    .filter(friendship => friendship.userId === userId || friendship.friendId === userId)
    .value();

  res.jsonp(userFriendships);
});


server.delete('/api/friendships', (req, res) => {

  const { userId, friendId } = req.body;


  const friendship = router.db
    .get('friendships')
    .find(f =>
      f.userId === userId && f.friendId === friendId ||
      f.userId === friendId && f.friendId === userId
    )
    .value();

  if (!friendship) {
    return res.status(404).jsonp({ message: 'friendship not found' });
  }

  router.db
    .get('friendships')
    .remove(f =>
      f.userId === userId && f.friendId === friendId ||
      f.userId === friendId && f.friendId === userId
    )
    .write();

  res.status(204).send();

});

server.use(router);

server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
