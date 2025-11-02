const express = require('express');
const router = express.Router();
const pool = require('../config/db');
require('dotenv').config();

router.post('/', async (req,res)=>{
  const { customerName, phone, area, otherInfo, items } = req.body;
  try{
    const deliveryFeePerItem = Number(process.env.DELIVERY_FEE_PER_ITEM || 5000);
    let deliveryFee = 0;
    let total = 0;
    (items||[]).forEach(it=>{
      const qty = Number(it.qty || it.quantity || 1);
      total += Number(it.price) * qty;
      deliveryFee += deliveryFeePerItem * qty;
    });
    const grandTotal = total + deliveryFee;
    const [result] = await pool.query('INSERT INTO orders (customer_name, phone, area, other_info, items, delivery_fee, total) VALUES (?,?,?,?,?,?,?)', [customerName, phone, area, otherInfo||'', JSON.stringify(items||[]), deliveryFee, grandTotal]);
    res.json({ id: result.insertId, message: 'Order received. You will be contacted for verification.' });
  }catch(err){ console.error(err); res.status(500).json({message:'Server error'}); }
});

router.get('/', async (req,res)=>{
  try{
    const [rows] = await pool.query('SELECT * FROM orders ORDER BY id DESC');
    res.json(rows.map(r=>({...r, items: JSON.parse(r.items || '[]')})));
  }catch(err){ console.error(err); res.status(500).json({message:'Server error'}); }
});

module.exports = router;