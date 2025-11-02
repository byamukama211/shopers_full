const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');

// === Multer setup for file uploads ===
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + '-' + file.originalname);
  },
});
const upload = multer({ storage });

// === Get all products ===
router.get('/', async (req, res) => {
  try {
    const cat = req.query.category;
    let q = 'SELECT * FROM products ORDER BY id DESC';
    let params = [];

    if (cat && cat !== 'all') {
      q = 'SELECT * FROM products WHERE category = ? ORDER BY id DESC';
      params = [cat];
    }

    const [rows] = await pool.query(q, params);

    const products = rows.map((r) => {
      let images = [];
      let sizes = [];
      try {
        images = JSON.parse(r.images || '[]');
      } catch {
        images = [];
      }
      try {
        sizes = JSON.parse(r.sizes || '[]');
      } catch {
        sizes = [];
      }
      return { ...r, images, sizes };
    });

    res.json(products);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// === Add a new product ===
router.post('/', auth, upload.array('images', 12), async (req, res) => {
  try {
    const { name, category, comment, sizes, price } = req.body;

    // ✅ Safely handle sizes
    let safeSizes = '[]';
    try {
      safeSizes = Array.isArray(sizes)
        ? JSON.stringify(sizes)
        : JSON.stringify(JSON.parse(sizes));
    } catch {
      safeSizes = JSON.stringify(
        typeof sizes === 'string' && sizes.trim() ? sizes.split(',') : []
      );
    }

    // ✅ Convert uploaded files to accessible image URLs
    const images = req.files.map((f) => '/uploads/' + f.filename);

    const [result] = await pool.query(
      'INSERT INTO products (name, category, comment, sizes, price, images) VALUES (?,?,?,?,?,?)',
      [name, category, comment, safeSizes, price, JSON.stringify(images)]
    );

    res.json({ id: result.insertId, message: 'Product added successfully' });
  } catch (err) {
    console.error('Error adding product:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// === Update a product ===
router.put('/:id', auth, upload.array('images', 12), async (req, res) => {
  try {
    const id = req.params.id;
    const { name, category, comment, sizes, price } = req.body;

    const [rows] = await pool.query('SELECT images FROM products WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Product not found' });

    let oldImages = [];
    try {
      oldImages = JSON.parse(rows[0].images || '[]');
    } catch {
      oldImages = [];
    }

    const added = req.files.map((f) => '/uploads/' + f.filename);
    const allImages = JSON.stringify(oldImages.concat(added));

    // Safe sizes
    let safeSizes = '[]';
    try {
      safeSizes = Array.isArray(sizes)
        ? JSON.stringify(sizes)
        : JSON.stringify(JSON.parse(sizes));
    } catch {
      safeSizes = JSON.stringify(
        typeof sizes === 'string' && sizes.trim() ? sizes.split(',') : []
      );
    }

    await pool.query(
      'UPDATE products SET name=?, category=?, comment=?, sizes=?, price=?, images=? WHERE id=?',
      [name, category, comment, safeSizes, price, allImages, id]
    );

    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// === Delete a product ===
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// === ✅ Record order with exact selected image ===
router.post('/order', async (req, res) => {
  try {
    const { customer_name, phone, area, other_info, items, delivery_fee, total } = req.body;

    // Each item now has .image (single selected image)
    const cleanItems = items.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      size: item.size,
      image: item.image, // ✅ only one image
      qty: item.qty,
    }));

    await pool.query(
      `INSERT INTO orders (customer_name, phone, area, other_info, items, delivery_fee, total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        customer_name,
        phone,
        area,
        other_info || '',
        JSON.stringify(cleanItems),
        delivery_fee || 0,
        total,
      ]
    );

    res.json({ message: 'Order saved successfully' });
  } catch (err) {
    console.error('Error saving order:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
