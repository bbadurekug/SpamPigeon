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

server.use(router);

server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
