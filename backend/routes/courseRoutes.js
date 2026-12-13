const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM courses ORDER BY id');
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM courses WHERE id=?', [req.params.id]);
  if(!rows.length) return res.status(404).json({message:'Cours introuvable'});
  res.json(rows[0]);
});

// NOUVEAU : les chapitres d'un cours
router.get('/:id/chapters', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM chapters WHERE course_id=? ORDER BY position', [req.params.id]);
  res.json(rows);
});


module.exports = router;