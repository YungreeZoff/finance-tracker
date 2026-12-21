const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const { name, budget_limit } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'name is required' });
  }
  try {
    const info = db.prepare(
      'INSERT INTO categories (name, budget_limit) VALUES (?, ?)'
    ).run(name.trim(), Number(budget_limit) || 0);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'Category with this name already exists' });
    }
    throw e;
  }
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Category not found' });
  const { name, budget_limit } = req.body;
  const newName = name !== undefined ? String(name).trim() : existing.name;
  const newLimit = budget_limit !== undefined ? Number(budget_limit) : existing.budget_limit;
  db.prepare('UPDATE categories SET name = ?, budget_limit = ? WHERE id = ?')
    .run(newName, newLimit, id);
  res.json(db.prepare('SELECT * FROM categories WHERE id = ?').get(id));
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Category not found' });
  res.status(204).end();
});

module.exports = router;
