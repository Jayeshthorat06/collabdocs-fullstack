import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { pool } from "../db/pool";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (![".txt", ".md"].includes(ext)) { const error: any = new Error("Only .txt and .md files are supported."); error.status = 400; return cb(error); }
    cb(null, true);
  }
});

router.post("/import", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose a .txt or .md file (maximum 1 MB)." });
    const text = req.file.buffer.toString("utf8").replace(/\u0000/g, "");
    const title = path.basename(req.file.originalname, path.extname(req.file.originalname)).slice(0, 200) || "Imported document";
    const paragraphs = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
      .map(line => ({ type: "paragraph", content: [{ type: "text", text: line }] }));
    const content = { type: "doc", content: paragraphs.length ? paragraphs : [{ type: "paragraph" }] };
    const result = await pool.query(
      "INSERT INTO documents(title,content,owner_id) VALUES($1,$2,$3) RETURNING id,title,content,updated_at,owner_id",
      [title, JSON.stringify(content), req.user!.id]
    );
    res.status(201).json({ document: { ...result.rows[0], role: "owner" } });
  } catch (error) { next(error); }
});
export default router;
