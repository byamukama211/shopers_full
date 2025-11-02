const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

(async ()=>{
  try{
    const [rows] = await pool.query('SELECT * FROM admins LIMIT 1');
    if(rows.length===0){
      const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
      await pool.query('INSERT INTO admins (username, password) VALUES (?,?)', ['admin', hashed]);
      console.log('Seeded admin user: admin');
    }
  }catch(err){ console.error('Admin seed error', err.message); }
})();

router.post('/login', async (req,res)=>{
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).json({message:'username & password required'});
  try{
    const [rows] = await pool.query('SELECT * FROM admins WHERE username = ?', [username]);
    if(rows.length===0) return res.status(401).json({message:'Invalid credentials'});
    const admin = rows[0];
    const ok = await bcrypt.compare(password, admin.password);
    if(!ok) return res.status(401).json({message:'Invalid credentials'});
    const token = jwt.sign({ id: admin.id, username: admin.username }, process.env.JWT_SECRET || 'secret', { expiresIn: '8h' });
    res.json({ token });
  }catch(err){ console.error(err); res.status(500).json({message:'Server error'}); }
});

module.exports = router;