const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', (req, res) => {
  const month = req.query.month;
  if (!month) return res.status(400).json({ error: 'month query param required (YYYY-MM)' });

  const rows = db.prepare(`
    SELECT c.id AS category_id,
           c.name,
           c.budget_limit,
           COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) AS spent,
           COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END), 0) AS income
    FROM categories c
    LEFT JOIN transactions t
      ON t.category_id = c.id
     AND strftime('%Y-%m', t.date) = ?
    GROUP BY c.id
    ORDER BY c.id
  `).all(month);

  const result = rows.map(r => ({
    ...r,
    remaining: r.budget_limit - r.spent,
    over_budget: r.spent > r.budget_limit
  }));

  res.json({ month, categories: result });
});

module.exports = router;
