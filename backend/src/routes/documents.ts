import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { canDelete, canEdit, canManageSharing, canRead } from "../services/access";

const router = Router();
const emptyDoc = { type: "doc", content: [{ type: "paragraph" }] };

async function roleFor(documentId: string, userId: string): Promise<"owner" | "viewer" | "editor" | null> {
  const result = await pool.query(
    `SELECT CASE WHEN d.owner_id=$2 THEN 'owner' ELSE s.permission END AS role
     FROM documents d LEFT JOIN document_shares s ON s.document_id=d.id AND s.user_id=$2
     WHERE d.id=$1 AND (d.owner_id=$2 OR s.user_id=$2)`,
    [documentId, userId]
  );
  return result.rows[0]?.role ?? null;
}

router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.id,d.title,d.updated_at,d.owner_id,u.name AS owner_name,
       CASE WHEN d.owner_id=$1 THEN 'owner' ELSE s.permission END AS role
       FROM documents d JOIN users u ON u.id=d.owner_id
       LEFT JOIN document_shares s ON s.document_id=d.id AND s.user_id=$1
       WHERE d.owner_id=$1 OR s.user_id=$1
       ORDER BY d.updated_at DESC`,
      [req.user!.id]
    );
    res.json({ documents: result.rows });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = z.object({ title: z.string().trim().min(1).max(200).optional() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Title must be 1–200 characters." });
    const result = await pool.query(
      "INSERT INTO documents(title,content,owner_id) VALUES($1,$2,$3) RETURNING id,title,content,updated_at,owner_id",
      [parsed.data.title || "Untitled document", emptyDoc, req.user!.id]
    );
    res.status(201).json({ document: { ...result.rows[0], role: "owner" } });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const role = await roleFor(req.params.id, req.user!.id);
    if (!canRead(role)) return res.status(404).json({ message: "Document not found or access denied." });
    const result = await pool.query(
      `SELECT d.id,d.title,d.content,d.updated_at,d.owner_id,u.name AS owner_name
       FROM documents d JOIN users u ON u.id=d.owner_id WHERE d.id=$1`,
      [req.params.id]
    );
    res.json({ document: { ...result.rows[0], role } });
  } catch (error) { next(error); }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const role = await roleFor(req.params.id, req.user!.id);
    if (!canEdit(role)) return res.status(role ? 403 : 404).json({ message: "You do not have edit access." });
    const parsed = z.object({
      title: z.string().trim().min(1).max(200).optional(),
      content: z.object({ type: z.literal("doc") }).passthrough().optional()
    }).refine((v) => v.title !== undefined || v.content !== undefined).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Provide a valid title or editor content." });
    const result = await pool.query(
      `UPDATE documents SET title=COALESCE($2,title),content=COALESCE($3::jsonb,content),updated_at=NOW()
       WHERE id=$1 RETURNING id,title,content,updated_at`,
      [req.params.id, parsed.data.title ?? null, parsed.data.content ? JSON.stringify(parsed.data.content) : null]
    );
    res.json({ document: result.rows[0] });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const role = await roleFor(req.params.id, req.user!.id);
    if (!canDelete(role)) return res.status(role ? 403 : 404).json({ message: "Only the owner can delete this document." });
    await pool.query("DELETE FROM documents WHERE id=$1", [req.params.id]);
    res.status(204).send();
  } catch (error) { next(error); }
});

router.post("/:id/share", async (req, res, next) => {
  try {
    const role = await roleFor(req.params.id, req.user!.id);
    if (!canManageSharing(role)) return res.status(role ? 403 : 404).json({ message: "Only the owner can manage sharing." });
    const parsed = z.object({ email: z.string().email(), permission: z.enum(["viewer", "editor"]) }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Provide a valid email and permission." });
    const target = await pool.query("SELECT id,name,email FROM users WHERE email=$1", [parsed.data.email.toLowerCase()]);
    if (!target.rowCount) return res.status(404).json({ message: "No registered user found with that email." });
    if (target.rows[0].id === req.user!.id) return res.status(400).json({ message: "You already own this document." });
    const result = await pool.query(
      `INSERT INTO document_shares(document_id,user_id,permission) VALUES($1,$2,$3)
       ON CONFLICT(document_id,user_id) DO UPDATE SET permission=EXCLUDED.permission
       RETURNING id,permission`,
      [req.params.id, target.rows[0].id, parsed.data.permission]
    );
    res.status(201).json({ share: { ...result.rows[0], user: target.rows[0] } });
  } catch (error) { next(error); }
});

router.get("/:id/shares", async (req, res, next) => {
  try {
    const role = await roleFor(req.params.id, req.user!.id);
    if (!canManageSharing(role)) return res.status(role ? 403 : 404).json({ message: "Only the owner can view sharing settings." });
    const result = await pool.query(
      `SELECT s.id,s.permission,u.id AS user_id,u.name,u.email
       FROM document_shares s JOIN users u ON u.id=s.user_id WHERE s.document_id=$1 ORDER BY u.name`,
      [req.params.id]
    );
    res.json({ shares: result.rows });
  } catch (error) { next(error); }
});

router.delete("/:id/share/:shareId", async (req, res, next) => {
  try {
    const role = await roleFor(req.params.id, req.user!.id);
    if (!canManageSharing(role)) return res.status(role ? 403 : 404).json({ message: "Only the owner can manage sharing." });
    await pool.query("DELETE FROM document_shares WHERE id=$1 AND document_id=$2", [req.params.shareId, req.params.id]);
    res.status(204).send();
  } catch (error) { next(error); }
});

export default router;
