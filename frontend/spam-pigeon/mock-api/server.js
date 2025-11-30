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

server.use(router);

server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
