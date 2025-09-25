import { Router } from 'express';
import { pool } from '../db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();
const router = Router();
const SECRET = process.env.JWT_SECRET || 'secret';

router.post('/register', async (req, res)=>{
  try{
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [email]) as any;
    if (exists.length) return res.status(400).json({ message: 'Email exists' });
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name,email,hash,role||'user']) as any;
    const user = { id: result.insertId, name, email, role: role||'user' };
    const token = jwt.sign(user, SECRET, { expiresIn: '7d' });
    res.json({ user, token });
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res)=>{
  try{
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]) as any;
    if (!rows.length) return res.status(400).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = jwt.sign(payload, SECRET, { expiresIn: '7d' });
    res.json({ user: payload, token });
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
