import { Request, Response, NextFunction } from "express";
export function notFound(_req: Request, res: Response) {
  res.status(404).json({ message: "Route not found." });
}
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);
  if (err?.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "File must be 1 MB or smaller." });
  if (err?.name === "MulterError") return res.status(400).json({ message: err.message });
  res.status(err?.status || 500).json({ message: err?.status ? err.message : "Unexpected server error." });
}
