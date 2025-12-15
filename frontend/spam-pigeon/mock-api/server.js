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

//Endpoint /api/friendships/invitations
server.post('/api/friendships/invitations', (req, res) => {
  const { senderId, receiverNick } = req.body;

  const invitations = router.db.get('invitations').value();
  const newId = (invitations.length ? Math.max(...invitations.map(i => i.Id)) : 0) + 1;

  const receiver = router.db.get('users').find({Nick: receiverNick}).value();
  const receiverId = receiver.Id;

  const newInvitation = {
    Id: newId,
    senderId,
    receiverId,
  }

  router.db.get('invitations').push(newInvitation).write();

  res.status(200).jsonp(newInvitation);

});

server.get('/api/friendships/invitations', (req, res) => {
  const receiverId = parseInt(req.query.ReceiverId, 10);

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
  const receiverId = parseInt(req.query.ReceiverId, 10);
  const senderId = parseInt(req.query.SenderId, 10);

  if (!receiverId || !senderId) {
    return res.status(400).jsonp({error: "Missing parameters"});
  }

  const invitation = router.db
    .get('invitations')
    .find({senderId, receiverId})
    .value();

  if (!invitation) {
    return res.status(400).jsonp({error: "Invitation not found"});
  }

  const newFriendships = [
    {
      UserId: senderId,
      FriendId: receiverId
    }
  ]

  router.db.get('friendships').push(newFriendship).write();

  router.db.get('invitations').remove({Id: invitation.Id}).write();

  res.status(201).jsonp(newFriendship);
})

server.use(router);

server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
