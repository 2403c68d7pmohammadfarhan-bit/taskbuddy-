// Task Manager API: Express + JWT auth + JSON-file storage + WebSocket live updates
const express = require('express'), http = require('http'), fs = require('fs');
const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const { WebSocketServer } = require('ws');

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const FILE = 'db.json';
const db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : { users: [], tasks: [], seq: 1 };
const save = () => fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
const STATUS = ['todo', 'doing', 'done'], PRIORITY = ['low', 'medium', 'high'];

const app = express();
app.use(express.json());
app.use(express.static('public'));
const server = http.createServer(app);

// ---- WebSocket: tell every signed-in client to refetch when anything changes
const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('connection', (sock, req) => {
  try { jwt.verify(new URL(req.url, 'http://x').searchParams.get('token'), SECRET); }
  catch { sock.close(1008); }
});
const broadcast = () => wss.clients.forEach(c => c.readyState === 1 && c.send('changed'));

// ---- Auth
const session = u => ({
  token: jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: '7d' }),
  user: { id: u.id, name: u.name, role: u.role },
});
const auth = (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').slice(7), SECRET); next(); }
  catch { res.status(401).json({ error: 'Please sign in again' }); }
};

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ error: 'Enter a name, an email and a password of 6+ characters' });
  if (db.users.some(u => u.email === email.toLowerCase()))
    return res.status(409).json({ error: 'That email is already registered' });
  const user = {
    id: db.seq++, name: name.trim(), email: email.toLowerCase(),
    hash: await bcrypt.hash(password, 10),
    role: db.users.length ? 'user' : 'admin', // first account becomes admin
  };
  db.users.push(user); save();
  res.json(session(user));
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find(u => u.email === String(email || '').toLowerCase());
  if (!user || !(await bcrypt.compare(password || '', user.hash)))
    return res.status(401).json({ error: 'Wrong email or password' });
  res.json(session(user));
});

// ---- Tasks (users see their own; admin sees everyone's)
const clean = b => ({
  title: String(b.title || '').trim().slice(0, 120),
  description: String(b.description || '').slice(0, 500),
  status: STATUS.includes(b.status) ? b.status : 'todo',
  priority: PRIORITY.includes(b.priority) ? b.priority : 'medium',
  due: /^\d{4}-\d{2}-\d{2}$/.test(b.due || '') ? b.due : '',
});
const canAccess = (req, t) => t && (t.userId === req.user.id || req.user.role === 'admin');

app.get('/api/tasks', auth, (req, res) =>
  res.json(db.tasks.filter(t => canAccess(req, t))
    .map(t => ({ ...t, owner: db.users.find(u => u.id === t.userId)?.name }))));

app.post('/api/tasks', auth, (req, res) => {
  const d = clean(req.body);
  if (!d.title) return res.status(400).json({ error: 'Add a title for the task' });
  const task = { id: db.seq++, userId: req.user.id, created: Date.now(), ...d };
  db.tasks.push(task); save(); broadcast();
  res.json(task);
});

app.put('/api/tasks/:id', auth, (req, res) => {
  const t = db.tasks.find(t => t.id === Number(req.params.id));
  if (!canAccess(req, t)) return res.status(404).json({ error: 'Task not found' });
  const d = clean({ ...t, ...req.body });
  if (!d.title) return res.status(400).json({ error: 'Add a title for the task' });
  Object.assign(t, d); save(); broadcast();
  res.json(t);
});

app.delete('/api/tasks/:id', auth, (req, res) => {
  const t = db.tasks.find(t => t.id === Number(req.params.id));
  if (!canAccess(req, t)) return res.status(404).json({ error: 'Task not found' });
  db.tasks = db.tasks.filter(x => x !== t); save(); broadcast();
  res.json({ ok: true });
});

server.listen(process.env.PORT || 3000, () => console.log('Running on http://localhost:3000'));
