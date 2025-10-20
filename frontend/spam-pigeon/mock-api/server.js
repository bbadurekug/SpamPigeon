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

  const user = router.db.get('users').find({ nick: login, password }).value();

  if (user) {
    res.jsonp({
      token: 'fake-jwt-token-' + user.nick,
      user: {
        nick: user.nick,
        displayedName: user.displayedName,
        email: user.email,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth
      }
    })
  } else {
    res.status(400).jsonp({ error: 'Bad request' });
  }
})















server.use(router);




server.listen(3000, () => {
  console.log('JSON Server is running on http://localhost:3000');
});
