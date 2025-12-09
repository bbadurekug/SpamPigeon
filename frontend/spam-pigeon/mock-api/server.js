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


// Endpoint /api/users/:id/channels
server.get('/api/users/:id/channels', (req, res) => {
  const userId = parseInt(req.params.id, 10);

  const user = router.db.get('users').find({Id: userId}).value();

  if (!user) {
    return res.status(400).jsonp({ error: 'User not found' });
  }

  const userChannels = router.db.get('channels')
    .filter(channel => channel.Members.includes(userId))
    .value();

  res.jsonp(userChannels);
});

//Endpoint /api/friendships/invitations
server.post('/api/friendships/invitations', (req, res) => {
  const { senderId, receiverNick } = req.body;

  const invitations = router.db.get('invitations').value();
  const newId = (invitations.length ? Math.max(...invitations.map(i => i.Id)) : 0) + 1;

  receiver = router.db.get('users').find({Nick: receiverNick}).value();
  receiverId = receiver.Id;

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

  res.json(receiverInvitations);
});

server.use(router);




server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
