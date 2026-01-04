const { channel } = require('diagnostics_channel');
const jsonServer = require('json-server');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

server.use(jsonServer.bodyParser);
server.use(middlewares);

// Endpoint /api/tokens
server.post('/api/tokens', (req, res) => {
  const { login, password } = req.body;

  const user = router.db.get('users').find({ Nick: login, PasswordHash: password }).value();

  if (user) {
    res.jsonp({
      token: 'fake-jwt-token-' + user.nick,
      userId: user.Id
    })
  } else {
    res.status(400).jsonp({ error: 'Bad request' });
  }
});

// Endpoint /api/users/:id

server.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id, 10);

  const user = router.db.get('users').find({Id: userId}).value();

  if (!user) {
    return res.status(400).jsonp({ error: 'User not found' });
  }

  res.jsonp(user);
})

// Endpoint GET /api/users/:id/settings
server.get('/api/users/:id/settings', (req, res) => {
  const userId = parseInt(req.params.id, 10);

  const user = router.db.get('users').find({Id: userId}).value();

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

server.use(router);

server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
