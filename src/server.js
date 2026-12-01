import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDirectory = path.resolve(__dirname, "..");

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: false
}));

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed"));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "X-Hub-Signature-256"]
}));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false
}));

app.use(express.static(frontendDirectory, {
  extensions: ["html"],
  maxAge: "1h",
  index: false
}));

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true, service: "faisal-md-backend" });
});

app.get("/api/status", (_req, res) => {
  res.status(200).json({
    ok: true,
    whatsapp: {
      configured: Boolean(process.env.WHATSAPP_APP_SECRET && process.env.WHATSAPP_VERIFY_TOKEN),
      cloudApiConfigured: Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
      verifyTokenConfigured: Boolean(process.env.WHATSAPP_VERIFY_TOKEN),
      appSecretConfigured: Boolean(process.env.WHATSAPP_APP_SECRET)
    }
  });
});

app.get("/webhooks/whatsapp", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    process.env.WHATSAPP_VERIFY_TOKEN &&
    token === process.env.WHATSAPP_VERIFY_TOKEN &&
    typeof challenge === "string"
  ) {
    return res.status(200).type("text/plain").send(challenge);
  }

  return res.sendStatus(403);
});

app.post(
  "/webhooks/whatsapp",
  express.raw({ type: "application/json", limit: "1mb" }),
  (req, res) => {
    const appSecret = process.env.WHATSAPP_APP_SECRET;
    const signature = req.get("X-Hub-Signature-256");

    if (!appSecret) return res.status(503).json({ error: "Webhook is not configured yet." });
    if (!signature || !signature.startsWith("sha256=")) return res.sendStatus(401);

    const expected = "sha256=" + crypto
      .createHmac("sha256", appSecret)
      .update(req.body)
      .digest("hex");

    const suppliedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      suppliedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(suppliedBuffer, expectedBuffer)
    ) return res.sendStatus(401);

    // Intentionally do not log or store message content in this starter.
    return res.sendStatus(200);
  }
);

app.use(express.json({ limit: "100kb" }));

app.get("/", (_req, res) => {
  res.sendFile(path.join(frontendDirectory, "index.html"));
});

app.use((err, _req, res, _next) => {
  if (err?.message === "Origin not allowed") {
    return res.status(403).json({ error: "Origin not allowed" });
  }
  console.error("Request error:", err?.message || "unknown");
  return res.status(400).json({ error: "Bad request" });
});

app.listen(port, () => {
  console.log(`FAISAL MD API listening on port ${port}`);
});
