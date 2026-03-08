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
  const voiceChannels = router.db.get('voiceChannels').value();

  const filteredNests = nests.filter(nest => {
    const ownerMatch = !ownerId || nest.ownerId === ownerId;
    const memberMatch = !memberId || nestsUsers.some(u => u.nestId === nest.id && u.memberId === memberId);
    return ownerMatch && memberMatch
  });

  const result = filteredNests.map(nest => {
    const members = nestsUsers.filter(user => user.nestId === nest.id)
      .map(user => ({
        nestId: user.nestId,
        userId: user.memberId,
        joinedAt: user.joinedAt
      }));

    const filteredTextChannels = textChannels.filter(channel => channel.nestId === nest.id)
      .map(channel => ({
        id: channel.id,
        nestId: channel.nestId,
        name: channel.name
      }));

    const filteredVoiceChannels = voiceChannels.filter(channel => channel.nestId === nest.id)
      .map(channel => ({
        id: channel.id,
        nestId: channel.nestId,
        name: channel.name
      }));

      return {
        ...nest,
        members: members,
        textChannels: filteredTextChannels,
        voiceChannels: filteredVoiceChannels
      }
  });

  res.jsonp(result);
});

server.post('/api/nests', (req, res) => {
  const { name, ownerId, imageData } = req.body;

  const nests = router.db.get('nests').value();
  const newNestId = (nests.length ? Math.max(...nests.map(n => n.Id)) : 0) + 1;
  const textChannels = router.db.get('textChannels').value();
  const voiceChannels = router.db.get('voiceChannels').value();
  
  const newTextChannelId = (textChannels.length ? Math.max(...textChannels.map(c => c.Id)) : 0) + 1;
  const newVoiceChannelId = (voiceChannels.length ? Math.max(...voiceChannels.map(c => c.Id)) : 0) + 1;
  const joinCode = crypto.randomUUID().slice(0, 6);
  const createdAt = new Date().toISOString();

  const newNest = {
    id: newNestId,
    name: name,
    ownerId: ownerId,
    imageData: imageData,
    joinCode: joinCode
  }

  const newNestUser = {
    nestId: newNestId,
    memberId: ownerId,
    joinedAt: createdAt
  }

  const newTextChannel = {
    id: newTextChannelId,
    nestId: newNestId,
    name: "general",
  }

  const newVoiceChannel = {
    id: newVoiceChannelId,
    nestId: newNestId,
    name: "general voice",
  }
  

  router.db.get('nests').push(newNest).write();
  router.db.get('nestsUsers').push(newNestUser).write();
  router.db.get('textChannels').push(newTextChannel).write();
  router.db.get('voiceChannels').push(newVoiceChannel).write();

  res.status(201).jsonp({
    ...newNest,
    Members: [
      {
        nestId: newNestId,
        userId: ownerId,
        joinedAt: createdAt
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

  if (name !== undefined) nest.name = name;
  if (ownerId !== undefined) nest.ownerId = ownerId;
  if (imageData !== undefined) nest.imageData = imageData;

  router.db.get('nests').find({ id: id }).assign(nest).write();

  res.jsonp(nest);
});

server.get('/api/nests/:id', (req, res) => {
  const nestId = parseInt(req.params.id, 10);

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests').find({ id: nestId }).value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const nestsUsers = router.db.get('nestsUsers').value();
  const textChannels = router.db.get('textChannels').value();
  const voiceChannels = router.db.get('voiceChannels').value();

  const members = nestsUsers
    .filter(u => u.nestId === nestId)
    .map(u => ({
      nestId: u.nestId,
      userId: u.memberId,
      joinedAt: u.joinedAt
    }));

  const tChannels = textChannels
    .filter(c => c.nestId === nestId)
    .map(c => ({
      id: c.id,
      nestId: c.nestId,
      name: c.name
    }));

  const vChannels = voiceChannels
    .filter(c => c.nestId === nestId)
    .map(c => ({
      id: c.id,
      nestId: c.nestId,
      name: c.name
    }));

  res.jsonp({
    ...nest,
    members: members,
    textChannels: tChannels,
    voiceChannels: vChannels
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
    .remove({ id: nestId })
    .write();

  router.db.get('nestsUsers')
    .remove({ nestId: nestId })
    .write();

  router.db.get('textChannels')
    .remove({ nestId: nestId })
    .write()

  router.db.get('voiceChannels')
    .remove({ nestId: nestId })
    .write()

  res.status(200).send()
});

server.post('/api/nests/users', (req, res) => {
  const { userId, joinCode } = req.body;

  if (!joinCode || Number.isNaN(userId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ joinCode: joinCode })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const existingMember = router.db.get('nestsUsers')
    .find({ nestId: nest.id, memberId: userId })
    .value();

  if (existingMember) {
    return res.status(400).jsonp({ error: 'Already a member' });
  }

  const newMember = {
    memberId: userId,
    nestId: nest.id,
    joinedAt: new Date().toISOString()
  }

  router.db.get('nestsUsers').push(newMember).write();

  res.status(200).jsonp(newMember);
});

server.delete('/api/nests/users', (req, res) => {
  const { nestId, userId } = req.body;
  const membership = router.db.get('nestsUsers').find({ nestId: nestId, memberId: userId}).value();

  if (!membership) {
    return res.status(400).jsonp({ error: 'Not a member!' });
  }

  router.db.get('nestsUsers').remove({ nestId: nestId, memberId: userId }).write();

  res.status(204).send();
});

// Endpoint /api/private-chats

server.post('/api/nests/text-channels', (req, res) => {
  const { nestId, name } = req.body;

  const channels = router.db.get('textChannels').value();
  const newChannelId = (channels.length ? Math.max(...channels.map(c => c.id)) : 0) + 1;

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ id: nestId })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const newChannel = {
    id: newChannelId,
    nestId: nestId,
    name: name,
  }

  router.db.get('textChannels').push(newChannel).write();

  res.status(200).jsonp(newChannel);
});

server.put('/api/nests/text-channels', (req, res) => {
  const { id, name } = req.body;

  const channel = router.db.get('textChannels').find({ id: id }).value();

  if (!channel) {
    return res.status(404).jsonp({ error: 'Channel not found' })
  }

  if (name !== undefined) channel.name = name;

  router.db.get('textChannels').find({ id: id }).assign(channel).write();

  res.jsonp(channel);
});

server.get('/api/nests/text-channels/:id', (req, res) => {
  const channelId = parseInt(req.params.id, 10);

  if (Number.isNaN(channelId)) {
    return res.status(400).jsonp('Missing parameter')
  }

  const channel = router.db.get('textChannels').find({ id: channelId }).value();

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

  const channel = router.db.get('textChannels').find({ id: channelId }).value();

  if (!channel) {
    return res.status(400).jsonp('Channel not found')
  }

  router.db.get('textChannels').remove({ id: channelId }).write();

  res.status(204).send();
})

// Endpoint /api/voice-chats

server.post('/api/nests/voice-channels', (req, res) => {
  const { nestId, name } = req.body;

  const channels = router.db.get('voiceChannels').value();
  const newChannelId = (channels.length ? Math.max(...channels.map(c => c.id)) : 0) + 1;

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ id: nestId })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const newChannel = {
    id: newChannelId,
    nestId: nestId,
    name: name,
  }

  router.db.get('voiceChannels').push(newChannel).write();

  res.status(200).jsonp(newChannel);
});

server.put('/api/nests/voice-channels', (req, res) => {
  const { id, name } = req.body;

  const channel = router.db.get('voiceChannels').find({ id: id }).value();

  if (!channel) {
    return res.status(404).jsonp({ error: 'Channel not found' })
  }

  if (name !== undefined) channel.name = name;

  router.db.get('voiceChannels').find({ id: id }).assign(channel).write();

  res.jsonp(channel);
});

server.get('/api/nests/voice-channels/:id', (req, res) => {
  const channelId = parseInt(req.params.id, 10);

  if (Number.isNaN(channelId)) {
    return res.status(400).jsonp('Missing parameter')
  }

  const channel = router.db.get('voiceChannels').find({ id: channelId }).value();

  if (!channel) {
    return res.status(400).jsonp('Channel not found')
  }

  res.jsonp(channel);
});

server.delete('/api/nests/voice-channels/:id', (req, res) => {
  const channelId = parseInt(req.params.id, 10);

  if (Number.isNaN(channelId)) {
    return res.status(400).jsonp('Missing parameter')
  }

  const channel = router.db.get('voiceChannels').find({ id: channelId }).value();

  if (!channel) {
    return res.status(400).jsonp('Channel not found')
  }

  router.db.get('voiceChannels').remove({ id: channelId }).write();

  res.status(204).send();
})

server.get('/api/private-chats/messages', (req, res) => {
  const userId = parseInt(req.query.userId);
  const privateChatId = parseInt(req.query.privateChatId);

  if (!privateChatId) {
    return res.status(400).jsonp({error: "Missing parameter: Id"});
  }

  const privateChat = router.db.get('privateChat')
    .find(privateChat => privateChat.id === privateChatId)
    .value();

  if (!privateChat) {
    return res.status(404).jsonp({error: "Private chat not found!"});
  }

  const messages = router.db.get('message').filter(m => m.privateChatId === privateChatId && m.authorId === userId);

  res.json(messages);
});

server.post('/api/private-chats/messages', (req, res ) => {
  const { privateChatId, authorId, content, replyToMessageId } = req.body;

  if (!privateChatId) {
    return res.status(400).jsonp({error: "Missing parameter: PrivateChatId"});
  }

  const privateChat = router.db.get('privateChat')
    .find(privateChat => privateChat.id === privateChatId)
    .value()

  if (!privateChat) {
    return res.status(400).jsonp({error: "Private chat not found"});
  }

  const messages = router.db.get('message').value();

  const newMessageId = (messages.length ? Math.max(...messages.map(m => m.id)) : 0) + 1;

  const newMessage = {
    id : newMessageId,
    privateChatId : privateChatId,
    authorId : authorId,
    content : content,
    createdAt : new Date().toISOString(),
    editedAt : null,
    replyToMessageId : replyToMessageId
  };

  router.db.get('message').push(newMessage).write();

  res.status(200).jsonp({ messageID : newMessageId});
});

server.put('/api/private-chats/messages', (req, res ) => {
  const { id, content } = req.body;

  if (!id) {
    return res.status(400).jsonp({error: "Missing parameter: Id"});
  }

  const message = router.db.get('message').find(m => m.id === id).value();

  if (!message) {
    return res.status(400).jsonp({error: "Chat message not found"});
  }

  message.content = content;
  message.editedAt = new Date().toISOString();
  router.db.write();

  res.status(200).jsonp({ messageID : id});
});

server.delete('/api/private-chats/messages/:id', (req, res ) => {
  const id = parseInt(req.params.id, 10);

  if (!id) {
    return res.status(400).jsonp({error: "Missing parameter: Id"});
  }

  router.db.get('message').remove({ id: id }).write();

  return res.status(200).jsonp({ id: id});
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
