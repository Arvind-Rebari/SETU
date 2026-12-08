
require("dotenv").config();

const express = require("express");
const cors = require("cors");

require("./config/database");

const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const referralRoutes = require("./routes/referralRoutes");
const clinicRoutes = require("./routes/clinicRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const messageRoutes = require("./routes/messageRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174"
  ]
}));

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "SETU Backend is running successfully!"
  });
});

// Authentication
app.use("/api/auth", authRoutes);

// Existing APIs
app.use("/api/patients", patientRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/clinics", clinicRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/ai", aiRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found."
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("SETU Backend Started Successfully");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Auth API: http://localhost:${PORT}/api/auth`);
  console.log(`Patients API: http://localhost:${PORT}/api/patients`);
  console.log(`Referrals API: http://localhost:${PORT}/api/referrals`);
  console.log("--------------------------------");
});
