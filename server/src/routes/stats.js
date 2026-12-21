const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', (req, res) => {
  const month = req.query.month;
  if (!month) return res.status(400).json({ error: 'month query param required (YYYY-MM)' });

  const rows = db.prepare(`
    SELECT c.id AS category_id,
           c.name,
           c.budget_limit AS target,
           COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END), 0) AS income,
           COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) AS spent
    FROM categories c
    LEFT JOIN transactions t
      ON t.category_id = c.id
     AND strftime('%Y-%m', t.date) = ?
    GROUP BY c.id
    ORDER BY c.id
  `).all(month);

  const categories = rows.map(r => {
    const balance = r.income - r.spent;
    const remaining = r.target - balance;
    const reached = balance >= r.target && r.target > 0;
    const progress = r.target > 0
      ? Math.max(0, Math.min(100, Math.round((balance / r.target) * 100)))
      : 0;
    return {
      category_id: r.category_id,
      name: r.name,
      target: r.target,
      income: r.income,
      spent: r.spent,
      balance,
      remaining,
      reached,
      progress
    };
  });

  res.json({ month, categories });
});

module.exports = router;
