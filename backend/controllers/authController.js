async function updateProfile(req, res) {
  try {
    const { full_name, email } = req.body;

    if (!full_name || !email) {
      return res.status(400).json({
        success: false,
        message: "Full name and email are required."
      });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name and email."
      });
    }

    const result = User.updateProfile(
      req.user.id,
      cleanName,
      cleanEmail
    );

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "User account not found."
      });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: req.user.id,
        full_name: cleanName,
        email: cleanEmail,
        role: req.user.role,
        clinic_id: req.user.clinic_id
      }
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered."
      });
    }

    console.error("Profile update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile."
    });
  }
}