const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');

function auth(req,res,next){
  const header = req.headers['authorization'];
  if(!header) return res.status(401).json({error:'No token'});
  const token = header.split(' ')[1];
  try{
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  }catch(err){ return res.status(401).json({error:'Invalid token'}); }
}

router.post('/', auth, async (req,res)=>{
  try{
    const userId = req.user.id;
    const {items, total} = req.body; // items: [{product_id, qty, price}]
    const conn = await pool.getConnection();
    try{
      await conn.beginTransaction();
      const [r] = await conn.query('INSERT INTO orders (user_id,total) VALUES (?,?)', [userId, total]);
      const orderId = r.insertId;
      for(const it of items){
        await conn.query('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?,?,?,?)', [orderId, it.product_id, it.qty, it.price]);
      }
      await conn.commit();
      res.json({ok:true, orderId});
    }catch(err){
      await conn.rollback();
      throw err;
    }finally{
      conn.release();
    }
  }catch(err){ console.error(err); res.status(500).json({error:'Server error'}); }
});

router.get('/', auth, async (req,res)=>{
  try{
    const userId = req.user.id;
    const [rows] = await pool.query('SELECT * FROM orders WHERE user_id = ?', [userId]);
    res.json(rows);
  }catch(err){ console.error(err); res.status(500).json({error:'Server error'}); }
});

module.exports = router;
