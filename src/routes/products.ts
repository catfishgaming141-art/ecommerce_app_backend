import { Router } from 'express';
import { pool } from '../db';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';
const router = Router();

// list products
router.get('/', async (req, res)=>{
  const [rows] = await pool.query('SELECT * FROM products') as any;
  res.json(rows);
});

// add product (admin)
router.post('/add', authenticateToken, requireAdmin, async (req: AuthRequest, res)=>{
  try{
    const { title, description, price, gender, quantity, image } = req.body;
    const [result] = await pool.query('INSERT INTO products (title,description,price,gender,quantity,image) VALUES (?,?,?,?,?,?)', [title,description,price,gender||'unisex',quantity||0,image||null]) as any;
    res.json({ id: result.insertId });
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
