const { channel } = require('diagnostics_channel');
const jsonServer = require('json-server');
const path = require('path');
const crypto = require('crypto');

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

  const filteredNests = nests.filter(nest => {
    const ownerMatch = !ownerId || nest.OwnerId === ownerId;
    const memberMatch = !memberId || nestsUsers.some(u => u.NestId === nest.Id && u.MemberId === memberId);
    return ownerMatch && memberMatch
  })

  res.jsonp(filteredNests);
});

server.get('/api/nests/:id', (req, res) => {
  const nestId = parseInt(req.params.id, 10);

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests').find({ Id: nestId }).value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  res.jsonp(nest);
});

server.put('/api/nests/', (req, res) => {
  const { id, name, ownerId, imageData } = req.body;

  const nest = router.db.get('nests').find({ Id: id }).value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' })
  }

  if (name !== undefined) nest.Name = name;
  if (ownerId !== undefined) nest.OwnerId = ownerId;
  if (imageData !== undefined) nest.ImageData = nestImageData;

  router.db.get('nests').find({ Id: id }).assign(nest).write();

  res.jsonp(nest);
})

server.post('/api/nests', (req, res) => {
  const { ownerId, nestImageData, nestName } = req.body;

  const nests = router.db.get('nests').value();
  const newNestId = (nests.length ? Math.max(...nests.map(n => n.Id)) : 0) + 1;
  const channels = router.db.get('textChannels').value();
  const newChannelId = (channels.length ? Math.max(...channels.map(c => c.Id)) : 0) + 1;
  const joinCode = crypto.randomUUID().slice(0, 6);

  const newNest = {
    Id: newNestId,
    Name: nestName,
    OwnerId: ownerId,
    ImageData: nestImageData,
    JoinCode: joinCode
  }

  const newNestUser = {
    NestId: newNestId,
    MemberId: ownerId,
    JoinedAt: new Date().toISOString()
  }

  const newTextChannel = {
    Id: newChannelId,
    NestId: newNestId,
    Name: "general",
  }

  router.db.get('nests').push(newNest).write();
  router.db.get('nestsUsers').push(newNestUser).write();
  router.db.get('textChannels').push(newTextChannel).write();

  res.status(201).jsonp(newNest);
})

server.delete('/api/nests/:nestId', (req, res) => {
  const nestId = parseInt(req.params.nestId, 10);
  const userId = parseInt(req.query.userId, 10);

  if (Number.isNaN(nestId) || Number.isNaN(userId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ Id: nestId })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const ownerRelation = router.db.get('nestsMembers')
    .find({ NestId: nestId, MemberId: userId, Role: 'owner' })
    .value();

  if (!ownerRelation) {
    return res.status(400).jsonp({ error: 'Access denied' });
  }

  router.db.get('nests')
    .remove({ Id: nestId })
    .write();

  router.db.get('nestsMembers')
    .remove({ NestId: nestId })
    .write();

  res.status(200).send()
})

server.get('/api/nests/:nestId/members', (req, res) => {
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

  const members = router.db.get('nestsMembers')
    .filter({ NestId: nestId })
    .value()


  res.jsonp(members);
})

server.post('/api/nests/join', (req, res) => {
  const { userId, joinCode } = req.body;

  if (!joinCode || Number.isNaN(userId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ JoinCode: joinCode })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const existingMember = router.db.get('nestsMembers')
    .find({ NestId: nest.Id, MemberId: userId })
    .value();

  if (existingMember) {
    return res.status(400).jsonp({ error: 'Already a member' });
  }

  const newMember = {
    MemberId: userId,
    NestId: nest.Id,
    Role: "member"
  }

  router.db.get('nestsMembers').push(newMember).write();

  res.status(200).jsonp(newMember);
})

server.get('/api/nests/:nestId/channels', (req, res) => {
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

  const channels = router.db.get('channels')
    .filter({ NestId: nestId })
    .value()


  res.jsonp(channels);
})

server.post('/api/nests/:nestId/channels', (req, res) => {
  const nestId = parseInt(req.params.nestId, 10);
  const { channelName, channelType } = req.body;
  console.log("name" + channelName);

  if (Number.isNaN(nestId)) {
    return res.status(400).jsonp({ error: 'Invalid parameters' });
  }

  const nest = router.db.get('nests')
    .find({ Id: nestId })
    .value();

  if (!nest) {
    return res.status(404).jsonp({ error: 'Nest not found' });
  }

  const newChannel = {
    NestId: nestId,
    Name: channelName,
    Type: channelType
  }

  router.db.get('channels').push(newChannel).write();

  res.status(200).jsonp(newChannel);
})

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
