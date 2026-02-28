import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import redis from '../config/redis';


interface DecodedToken extends JwtPayload {
  id: string;
  role: string;
}

export const isCollector = async (req: Request, res: Response, next: NextFunction) => {
  try {
  
    const {token} = req.cookies;
    if (!token) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    // 🔒 Check if blacklisted
    const isBlacklisted = await redis.get(`bl_${token}`);
    if (isBlacklisted) {
      return res.status(401).json({ message: 'Token expired or blacklisted' });
    }

    // ✅ Verify & decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as DecodedToken;
    console.log('Decoded token:', decoded); // Debugging log
    req.user = { id: decoded.id, role: decoded.role }; // 👈 add proper typing instead of `any`

    if (req.user.role !== 'collector') {
      return res.status(403).json({ message: 'Access denied: Collectors only' });
    }

    next();
  } catch (err) {
    console.error('Auth error:', err);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
