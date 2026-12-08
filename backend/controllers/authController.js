
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      clinicId: user.clinic_id
    },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );
}

// One-time setup for the first administrator
async function setupAdmin(req, res) {
  try {
    const { fullName, email, password, clinicId, setupKey } = req.body;

    if (!process.env.SETU_SETUP_KEY || !process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Authentication environment variables are not configured."
      });
    }

    if (setupKey !== process.env.SETU_SETUP_KEY) {
      return res.status(403).json({
        success: false,
        message: "Invalid setup key."
      });
    }

    if (User.countAdmins() > 0) {
      return res.status(403).json({
        success: false,
        message: "Initial administrator setup has already been completed."
      });
    }

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !Number.isInteger(Number(clinicId))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid name, email, password and clinic ID."
      });
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const numericClinicId = Number(clinicId);

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 100 characters."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (password.length < 10 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must contain 10 to 72 characters."
      });
    }

    if (!User.clinicExists(numericClinicId)) {
      return res.status(400).json({
        success: false,
        message: "The selected clinic does not exist."
      });
    }

    if (User.findByEmail(cleanEmail)) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = User.createUser({
      fullName: cleanName,
      email: cleanEmail,
      passwordHash,
      role: "admin",
      clinicId: numericClinicId
    });

    return res.status(201).json({
      success: true,
      message: "SETU administrator created successfully.",
      user,
      token: createToken(user)
    });
  } catch (error) {
    console.error("Admin setup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create administrator."
    });
  }
}

// User login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured."
      });
    }

    const user = User.findByEmail(email.trim().toLowerCase());

    if (!user || user.is_active !== 1) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const safeUser = User.findById(user.id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: safeUser,
      token: createToken(safeUser)
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log in."
    });
  }
}

// Get current logged-in user
function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user
  });
}

module.exports = {
  setupAdmin,
  login,
  getMe
};
