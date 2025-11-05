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

server.post('/api/users/:id/channels', (req, res) => {
  const userId = parseInt(req.params.id, 10);
  const { name } = req.body;

  const user = router.db.get('users').find({ Id: userId }).value();

  const channels = router.db.get('channels').value();
  const newId = (channels.length ? Math.max(...channels.map(c => c.Id)) : 0) + 1;

  const newChannel = {
    Id: newId,
    Name: name,
    ImageData: `https://picsum.photos/seed/${newId}/100/100`,
    OwnerId: userId,
    Members: [userId],
  }

  router.db.get('channels').push(newChannel).write();

  res.status(201).jsonp(newChannel);
})

server.use(router);




server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
