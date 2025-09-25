import { Router } from 'express';
import { pool } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';
const router = Router();

// place order
router.post('/place', authenticateToken, async (req: AuthRequest, res)=>{
  try{
    const userId = req.user.id;
    const { items, total } = req.body; // items: [{product_id, qty, price}]
    const conn = await pool.getConnection();
    try{
      await conn.beginTransaction();
      const [orderResult] = await conn.query('INSERT INTO orders (user_id,total) VALUES (?,?)', [userId, total]) as any;
      const orderId = orderResult.insertId;
      for(const it of items){
        await conn.query('INSERT INTO order_items (order_id,product_id,qty,price) VALUES (?,?,?,?)', [orderId, it.product_id, it.qty, it.price]);
        await conn.query('UPDATE products SET quantity = quantity - ? WHERE id = ?', [it.qty, it.product_id]);
      }
      await conn.commit();
      res.json({ orderId });
    }catch(err){
      await conn.rollback();
      throw err;
    }finally{
      conn.release();
    }
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// admin: orders count
router.get('/count', authenticateToken, async (req: AuthRequest, res)=>{
  try{
    const [rows] = await pool.query('SELECT COUNT(*) as total FROM orders') as any;
    res.json(rows[0]);
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
