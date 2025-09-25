const express = require('express');
const router = express.Router();
const pool = require('../db');

// list products with pagination
router.get('/', async (req,res)=>{
  try{
    const page = parseInt(req.query.page)||1;
    const limit = parseInt(req.query.limit)||12;
    const offset = (page-1)*limit;
    const [rows] = await pool.query('SELECT p.id,p.title,p.price,p.image, c.name AS category FROM products p LEFT JOIN categories c ON p.category_id = c.id LIMIT ? OFFSET ?', [limit, offset]);
    res.json(rows);
  }catch(err){ console.error(err); res.status(500).json({error:'Server error'}); }
});

router.get('/:id', async (req,res)=>{
  try{
    const id = req.params.id;
    const [rows] = await pool.query('SELECT p.*, c.name AS category FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?', [id]);
    if(!rows.length) return res.status(404).json({error:'Not found'});
    res.json(rows[0]);
  }catch(err){ console.error(err); res.status(500).json({error:'Server error'}); }
});

module.exports = router;
