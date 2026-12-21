process.env.DB_PATH = ':memory:';

const request = require('supertest');
const app = require('../app');
const db = require('../db');

beforeEach(() => {
  db.exec('DELETE FROM transactions; DELETE FROM categories;');
});

describe('categories', () => {
  test('POST creates a category', async () => {
    const res = await request(app).post('/api/categories')
      .send({ name: 'Продукты', budget_limit: 5000 });
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe('Продукты');
    expect(res.body.budget_limit).toBe(5000);
  });

  test('POST rejects empty name', async () => {
    const res = await request(app).post('/api/categories').send({ name: '' });
    expect(res.statusCode).toBe(400);
  });

  test('POST rejects duplicate name', async () => {
    await request(app).post('/api/categories').send({ name: 'A' });
    const res = await request(app).post('/api/categories').send({ name: 'A' });
    expect(res.statusCode).toBe(409);
  });

  test('PUT updates budget_limit', async () => {
    const c = await request(app).post('/api/categories').send({ name: 'B', budget_limit: 100 });
    const res = await request(app).put(`/api/categories/${c.body.id}`).send({ budget_limit: 200 });
    expect(res.statusCode).toBe(200);
    expect(res.body.budget_limit).toBe(200);
  });

  test('DELETE removes category', async () => {
    const c = await request(app).post('/api/categories').send({ name: 'C' });
    const res = await request(app).delete(`/api/categories/${c.body.id}`);
    expect(res.statusCode).toBe(204);
  });
});

describe('transactions and stats', () => {
  test('computes savings balance: income increases, expense decreases', async () => {
    const c = await request(app).post('/api/categories')
      .send({ name: 'Отпуск', budget_limit: 50000 });
    const catId = c.body.id;

    await request(app).post('/api/transactions').send({
      category_id: catId, amount: 3000, type: 'income', date: '2026-12-01', note: 'премия'
    });
    await request(app).post('/api/transactions').send({
      category_id: catId, amount: 1000, type: 'expense', date: '2026-12-02', note: 'ремонт'
    });

    const stats = await request(app).get('/api/stats?month=2026-12');
    expect(stats.statusCode).toBe(200);
    const cat = stats.body.categories.find(x => x.category_id === catId);
    expect(cat.target).toBe(50000);
    expect(cat.income).toBe(3000);
    expect(cat.spent).toBe(1000);
    expect(cat.balance).toBe(2000);
    expect(cat.remaining).toBe(48000);
    expect(cat.reached).toBe(false);
    expect(cat.progress).toBe(4);
  });

  test('goal reached when income covers target', async () => {
    const c = await request(app).post('/api/categories')
      .send({ name: 'Отпуск', budget_limit: 1000 });
    const catId = c.body.id;

    await request(app).post('/api/transactions').send({
      category_id: catId, amount: 1200, type: 'income', date: '2026-12-01'
    });

    const stats = await request(app).get('/api/stats?month=2026-12');
    const cat = stats.body.categories.find(x => x.category_id === catId);
    expect(cat.balance).toBe(1200);
    expect(cat.remaining).toBe(-200);
    expect(cat.reached).toBe(true);
    expect(cat.progress).toBe(100);
  });

  test('transaction for missing category returns 404', async () => {
    const res = await request(app).post('/api/transactions').send({
      category_id: 999, amount: 100, type: 'expense', date: '2026-12-01'
    });
    expect(res.statusCode).toBe(404);
  });

  test('stats without month returns 400', async () => {
    const res = await request(app).get('/api/stats');
    expect(res.statusCode).toBe(400);
  });

  test('GET transactions filters by month', async () => {
    const c = await request(app).post('/api/categories').send({ name: 'X' });
    await request(app).post('/api/transactions').send({
      category_id: c.body.id, amount: 10, type: 'expense', date: '2026-12-01'
    });
    await request(app).post('/api/transactions').send({
      category_id: c.body.id, amount: 20, type: 'expense', date: '2027-01-01'
    });
    const res = await request(app).get('/api/transactions?month=2026-12');
    expect(res.body.length).toBe(1);
    expect(res.body[0].amount).toBe(10);
  });
});
