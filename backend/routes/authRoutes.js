const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');

// INSCRIPTION
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
    if (password.length < 4) return res.status(400).json({ message: 'Mot de passe trop court' });

    const [existe] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existe.length > 0) return res.status(400).json({ message: 'Cet email existe déjà, connecte-toi' });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hash]);

    const token = jwt.sign({ id: result.insertId, email }, process.env.JWT_SECRET || 'minanou-secret', { expiresIn: '7d' });
    res.json({ message: 'Compte créé', token, user: { id: result.insertId, name, email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// CONNEXION
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email + mot de passe obligatoires' });

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ message: 'Email ou mot de passe faux' });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Email ou mot de passe faux' });

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'minanou-secret', { expiresIn: '7d' });
    res.json({ message: 'Connecté', token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;