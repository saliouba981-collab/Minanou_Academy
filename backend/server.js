const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { all, get, run, initDB } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'minanou-secret-123';

// --- AUTH ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Champs manquants' });
    const existing = await get(`SELECT * FROM users WHERE email = ?`, [email]);
    if (existing) return res.status(400).json({ error: 'Email déjà utilisé' });
    const hash = await bcrypt.hash(password, 10);
    const result = await run(`INSERT INTO users (name, email, password) VALUES (?,?,?)`, [name, email, hash]);
    const token = jwt.sign({ id: result.lastID, email }, JWT_SECRET);
    res.json({ token, user: { id: result.lastID, name, email } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await get(`SELECT * FROM users WHERE email = ?`, [email]);
    if (!user) return res.status(400).json({ error: 'Email introuvable' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Mot de passe incorrect' });
    const token = jwt.sign({ id: user.id, email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- COURSES ---
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await all(`SELECT * FROM courses ORDER BY id ASC`);
    res.json(courses);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await get(`SELECT * FROM courses WHERE id = ?`, [req.params.id]);
    if (!course) return res.status(404).json({ error: 'Cours introuvable' });
    res.json(course);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- CHAPTERS ---
app.get('/api/courses/:id/chapters', async (req, res) => {
  try {
    const chapters = await all(`SELECT * FROM chapters WHERE course_id = ? ORDER BY position ASC`, [req.params.id]);
    res.json(chapters);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/', (req, res) => res.send('Minanou Academy Backend OK'));

const PORT = process.env.PORT || 10000;
initDB().then(() => {
  app.listen(PORT, () => console.log(`Serveur sur port ${PORT}`));
});