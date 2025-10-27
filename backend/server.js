const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan");
const fs = require("fs");
const path = require("path");
const { Server } = require("socket.io");

const authRoutes = require("./routes/authRoutes");
const trackingRoutes = require("./routes/trackingRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const contactRoutes = require("./routes/contactRoutes");
const simTrackingRoutes = require("./routes/simTrackingRoutes");
const fastagTrackingRoutes = require("./routes/fastagTrackingRoutes");
const fastagRoutes = require("./routes/fastagRoutes");
const userRequestRoutes = require("./routes/userRequestRoutes");
const unifiedTrackingRoutes = require("./routes/unifiedTrackingRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const userRoutes = require('./routes/userRoutes');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads', 'profile-images');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Make io instance globally available
global.io = io;

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  // Join user-specific room for notifications
  socket.on('join', (userId) => {
    console.log(`Socket ${socket.id} joining room for user ${userId}`);
    socket.join(userId);
    console.log(`Current rooms for socket ${socket.id}:`, socket.rooms);
    console.log(`User ${userId} joined their notification room`);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

app.set("io", io);

// Create a write stream (in append mode) for access logs
const accessLogStream = fs.createWriteStream(
  path.join(__dirname, "access.log"),
  { flags: "a" }
);

// Use Morgan for logging
app.use(morgan("combined", { stream: accessLogStream })); // logs to file
// app.use(morgan("dev")); 

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Routes middleware
app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/tracking", trackingRoutes);
app.use("/api/vehicle", vehicleRoutes);
app.use("/api/userRequest", userRequestRoutes);
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/allocations", require("./routes/allocationRoutes"));
app.use("/api/sim-tracking", simTrackingRoutes);
app.use("/api/fastag-tracking", fastagTrackingRoutes);
app.use("/api/fastag", fastagRoutes);
app.use("/api/unified-tracking", unifiedTrackingRoutes);
app.use("/api/logs", require("./routes/logGeneratorRoutes"));
app.use("/api/notifications", notificationRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});