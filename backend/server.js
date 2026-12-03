require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

// Import routes
const authRoutes = require("./src/routes/authRoutes");
const medicineRoutes = require("./src/routes/medicineRoutes");
const orderRoutes = require("./src/routes/orderRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

// Import order controller to inject Socket.io instance
const orderController = require("./src/controllers/orderController");

const app = express();
app.set("trust proxy", 1);
const server = http.createServer(app);

// --- Socket.io Setup ---------------------------------------------------------
const io = new Server(server, {
  cors: {
    origin: (process.env.FRONTEND_URL || "http://localhost:3000").split(",").map(u => u.trim().replace(/\/+$/, "")),
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Inject io into orderController for real-time events
orderController.setIO(io);

io.on("connection", (socket) => {
  console.log(`?? Socket connected: ${socket.id}`);

  // Client sends their userId to join their personal room
  socket.on("join", (userId) => {
    if (userId) {
      socket.join(`user:${userId}`);
      console.log(`?? Socket ${socket.id} joined room user:${userId}`);
    }
  });

  // Admin room
  socket.on("join:admin", () => {
    socket.join("room:admin");
    console.log(`?? Socket ${socket.id} joined admin room`);
  });

  socket.on("disconnect", () => {
    console.log(`? Socket disconnected: ${socket.id}`);
  });
});

// --- Middleware ---------------------------------------------------------------
// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: (process.env.FRONTEND_URL || "http://localhost:3000").split(",").map(u => u.trim().replace(/\/+$/, "")),
    credentials: true,
  })
);

// Rate limiting � 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again later." },
});
app.use("/api/", limiter);

// Stricter limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: "Too many login attempts. Please try again later." },
});
app.use("/api/v1/auth/login", authLimiter);
app.use("/api/v1/auth/register", authLimiter);

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Static files � serve prescription uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --- Routes ------------------------------------------------------------------
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/medicines", medicineRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/admin", adminRoutes);

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CareX API is running.",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: err.message || "Internal server error." });
});

// --- Start Server -------------------------------------------------------------
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`?? CareX Backend running on port ${PORT}`);
  console.log(`?? Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`?? Socket.io ready`);
});

module.exports = { app, server, io };
