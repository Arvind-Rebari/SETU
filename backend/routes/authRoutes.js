
const express = require("express");

const router = express.Router();

const {
  setupAdmin,
  login,
  getMe
} = require("../controllers/authController");

const {
  authenticateToken
} = require("../middleware/authMiddleware");

// Create the first administrator
router.post("/setup-admin", setupAdmin);

// User login
router.post("/login", login);

// Get logged-in user's details
router.get("/me", authenticateToken, getMe);

module.exports = router;
