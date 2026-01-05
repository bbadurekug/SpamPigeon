const { channel } = require('diagnostics_channel');
const jsonServer = require('json-server');
const path = require('path');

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
  const userId = parseInt(req.query.Members, 10);

  if (!userId) {
    return res.status(400).jsonp({error: "Missing parameter"})
  }

  const userNests = router.db.get('nests')
    .filter(nest => nest.Members.includes(userId))
    .value();

  res.jsonp(userNests);
});

server.post('/api/nests', (req, res) => {
  const { ownerId, nestImageData, nestName } = req.body;

  const nests = router.db.get('nests').value();
  const newId = (nests.length ? Math.max(...nests.map(c => c.Id)) : 0) + 1;

  const newNest = {
    Id: newId,
    Name: nestName,
    ImageData: nestImageData,
    OwnerId: ownerId,
    Members: [ownerId]
  }

  router.db.get('nests').push(newNest).write();

  res.status(201).jsonp(newNest);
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
