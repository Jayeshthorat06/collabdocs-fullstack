import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { pool } from "../db/pool";

const secret = () => process.env.JWT_SECRET || "";
declare global {
  namespace Express { interface Request { user?: { id: string; name: string; email: string }; } }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token || !secret()) return res.status(401).json({ message: "Authentication required." });
    const payload = jwt.verify(token, secret()) as jwt.JwtPayload;
    if (!payload.sub) return res.status(401).json({ message: "Invalid token." });
    const result = await pool.query("SELECT id,name,email FROM users WHERE id=$1", [payload.sub]);
    if (!result.rowCount) return res.status(401).json({ message: "User no longer exists." });
    req.user = result.rows[0];
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}
