const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'market_db',
  password: '112233',
  port: 5432,
});

// کردنەوەی پەڕەی سەرەکی
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 1. هێنانی هەموو بەرهەمەکان
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY id DESC');
    res.json({ success: true, products: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. گەڕان بەپێی بارکۆد
app.get('/api/product/:barcode', async (req, res) => {
  const { barcode } = req.params;
  try {
    const result = await pool.query('SELECT * FROM products WHERE barcode = $1', [barcode]);
    if (result.rows.length > 0) {
      res.json({ success: true, product: result.rows[0] });
    } else {
      res.status(404).json({ success: false, message: 'کالایەکە نەدۆزرایەوە' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. زیادکردنی بەرهەمی نوێ
app.post('/api/products', async (req, res) => {
  const { barcode, name, price, quantity } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO products (barcode, name, price, quantity) VALUES ($1, $2, $3, $4) RETURNING *',
      [barcode, name, price, quantity]
    );
    res.json({ success: true, product: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: 'بارکۆدەکە دووبارەیە یان کێشەیەک هەیە!' });
  }
});

// 4. دەستکاریکردنی بەرهەم
app.put('/api/products/:barcode', async (req, res) => {
  const { barcode } = req.params;
  const { name, price, quantity } = req.body;
  try {
    const result = await pool.query(
      'UPDATE products SET name = $1, price = $2, quantity = $3 WHERE barcode = $4 RETURNING *',
      [name, price, quantity, barcode]
    );
    if (result.rows.length > 0) {
      res.json({ success: true, product: result.rows[0] });
    } else {
      res.status(404).json({ success: false, message: 'بەرهەمەکە نەدۆزرایەوە بۆ دەستکاریکردن' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. سڕینەوەی بەرهەم
app.delete('/api/products/:barcode', async (req, res) => {
  const { barcode } = req.params;
  try {
    const result = await pool.query('DELETE FROM products WHERE barcode = $1 RETURNING *', [barcode]);
    if (result.rows.length > 0) {
      res.json({ success: true, message: 'بەرهەمەکە بە سەرکەوتوویی سڕایەوە' });
    } else {
      res.status(404).json({ success: false, message: 'بەرهەمەکە نەدۆزرایەوە' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// دروستکردنی خشتە ئەگەر نەبوو
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        barcode VARCHAR(100) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        price NUMERIC NOT NULL,
        quantity INT DEFAULT 0
      );
    `);
    console.log('✅ داتابەیسەکە بە سەرکەوتوویی ئامادەکرا!');
  } catch (err) {
    console.error(err);
  }
};

app.listen(3000, () => {
  console.log('سێرڤەرەکە لەسەر پۆڕتی 3000 لەکاردا... http://localhost:3000');
  initDb();
});