import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth";
import documentRoutes from "./routes/documents";
import uploadRoutes from "./routes/uploads";
import { authenticate } from "./middleware/auth";
import { errorHandler, notFound } from "./middleware/error";

export const app = express();
app.use(helmet());

const allowedOrigins = (
  process.env.CLIENT_ORIGIN || "http://localhost:5173"
)
  .split(",")
  .map(origin => origin.trim());

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));
app.get("/health", (_req, res) => res.json({ status: "ok", service: "collabdocs-api" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), authRoutes);
app.use("/api/documents", authenticate, documentRoutes);
app.use("/api/uploads", authenticate, uploadRoutes);
app.use(notFound);
app.use(errorHandler);
