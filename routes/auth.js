const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.post('/register', async (req,res)=>{
  try{
    const {name, email, password} = req.body;
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if(rows.length) return res.status(400).json({error:'Email already exists'});
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query('INSERT INTO users (name,email,password) VALUES (?,?,?)', [name,email,hashed]);
    res.json({ok:true, id: result.insertId});
  }catch(err){
    console.error(err);
    res.status(500).json({error:'Server error'});
  }
});

router.post('/login', async (req,res)=>{
  try{
    const {email,password} = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if(!rows.length) return res.status(400).json({error:'Invalid credentials'});
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if(!match) return res.status(400).json({error:'Invalid credentials'});
    const token = jwt.sign({id:user.id, email:user.email, name:user.name}, process.env.JWT_SECRET || 'secret', {expiresIn:'7d'});
    res.json({token, user:{id:user.id,name:user.name,email:user.email}});
  }catch(err){
    console.error(err);
    res.status(500).json({error:'Server error'});
  }
});

module.exports = router;
