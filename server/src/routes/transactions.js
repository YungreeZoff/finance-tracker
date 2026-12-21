const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', (req, res) => {
  const month = req.query.month;
  let rows;
  if (month) {
    rows = db.prepare(
      "SELECT * FROM transactions WHERE strftime('%Y-%m', date) = ? ORDER BY date DESC, id DESC"
    ).all(month);
  } else {
    rows = db.prepare('SELECT * FROM transactions ORDER BY date DESC, id DESC').all();
  }
  res.json(rows);
});

router.post('/', (req, res) => {
  const { category_id, amount, type, date, note } = req.body;
  if (!category_id || !amount || !type || !date) {
    return res.status(400).json({ error: 'category_id, amount, type, date are required' });
  }
  if (!['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'type must be income or expense' });
  }
  const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(category_id);
  if (!cat) return res.status(404).json({ error: 'Category not found' });

  const info = db.prepare(
    'INSERT INTO transactions (category_id, amount, type, date, note) VALUES (?, ?, ?, ?, ?)'
  ).run(category_id, Number(amount), type, date, note || null);
  const created = db.prepare('SELECT * FROM transactions WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Transaction not found' });
  res.status(204).end();
});

module.exports = router;
