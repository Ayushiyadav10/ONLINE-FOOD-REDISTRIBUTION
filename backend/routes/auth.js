const express = require("express");
const User = require("../models/User");

const router = express.Router();

// SIGNUP API
router.post("/signup", async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const user = new User({ name, email, password, role });
  await user.save();

  res.json({ message: "User registered successfully", role });
});

// LOGIN API
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  if (user.password !== password) {
    return res.status(400).json({ message: "Wrong password" });
  }

  res.json({
  message: "Login successful",
  role: user.role,
  name: user.name,
  email: user.email
});

});

module.exports = router;
