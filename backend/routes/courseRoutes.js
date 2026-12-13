const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET /api/courses - Liste de tous les cours
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM courses ORDER BY id');
    res.json(rows);
  } catch (err) {
    console.error('Erreur GET /api/courses :', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/courses/:id - Un cours
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Cours non trouvé' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Erreur GET /api/courses/:id :', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/courses/:id/chapters - Chapitres d'un cours
router.get('/:id/chapters', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM chapters WHERE course_id = ? ORDER BY order_index ASC',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('Erreur GET /api/courses/:id/chapters :', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;