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

//Endpoint /api/friendships/invitations
server.post('/api/friendships/invitations', (req, res) => {
  const { senderId, receiverNick } = req.body;

  const invitations = router.db.get('invitations').value();
  const newId = (invitations.length ? Math.max(...invitations.map(i => i.Id)) : 0) + 1;

  const receiver = router.db.get('users').find({Nick: receiverNick}).value();
  const receiverId = receiver.Id;

  const newInvitation = {
    Id: newId,
    SenderId: senderId,
    ReceiverId: receiverId,
  }

  router.db.get('invitations').push(newInvitation).write();

  res.status(200).jsonp(newInvitation);

});

server.delete('/api/friendships/invitations', (req, res) => {
  
  const { senderId, receiverId } = req.body;


  const invitation = router.db
    .get('invitations')
    .find({ SenderId: senderId, ReceiverId: receiverId })
    .value();

  if (!invitation) {
    return res.status(404).jsonp({ message: 'Invitation not found' });
  }

  router.db
    .get('invitations')
    .remove({ SenderId: senderId, ReceiverId: receiverId })
    .write();

  res.status(204).send();

});

server.get('/api/friendships/invitations', (req, res) => {
  const receiverId = parseInt(req.query.ReceiverId, 10);

  if (!receiverId) {
    return res.status(400).jsonp({error: "Missing ReceiverId parameter"});
  }

  const receiverInvitations = router.db.get('invitations')
    .filter(invitation => invitation.ReceiverId === receiverId)
    .value();


  res.jsonp(receiverInvitations);

});




//Endpoint /api/friendships/invitations/approval
server.post('/api/friendships/invitations/approval', (req, res) => {
  const { senderId, receiverId }= req.body;
  console.log(senderId, receiverId);
  const invitation = router.db
    .get('invitations')
    .find({SenderId: senderId, ReceiverId: receiverId})
    .value();

  if (!invitation) {
    return res.status(400).jsonp({error: "Invitation not found"});
  }

  const friendships = router.db.get('friendships').value();
  const newId = (friendships.length ? Math.max(...friendships.map(i => i.Id)) : 0) + 1;

  const newFriendship = {
      Id: newId,
      UserId: receiverId,
      FriendId: senderId
  }


  router.db.get('friendships').push(newFriendship).write();

  router.db.get('invitations').remove({SenderId: senderId, ReceiverId: receiverId}).write();

  res.status(200).jsonp(newFriendship);
})

//Endpoint /api/friendships
server.get('/api/friendships', (req, res) => {
  const userId = parseInt(req.query.UserId, 10);

  if (!userId) {
    return res.status(400).jsonp({error: "Missing UserId parameter"});
  }

  const userFriendships = router.db.get('friendships')
    .filter(friendship => friendship.UserId === userId || friendship.FriendId === userId)
    .value();

  for (const friendship of userFriendships) {
    if (friendship.FriendId === userId) {
      friendship.FriendId = friendship.UserId;
      friendship.UserId = userId;
    }
  }
  res.jsonp(userFriendships);
});

server.use(router);

server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
