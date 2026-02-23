import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Company from "../models/Company.js";
import User from "../models/User.js";

const router = express.Router();

router.post("/register-company", async (req, res) => {
  try {
    const { companyName, ownerName, email, password } = req.body;
    if (!companyName || !ownerName || !email || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const existing = await User.findOne({ email, isDeleted: false });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const company = await Company.create({ name: companyName });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      companyId: company._id,
      name: ownerName,
      email,
      password: hashed,
      role: "Owner"
    });

    return res.status(201).json({
      message: "Company registered",
      userId: user._id,
      companyId: company._id
    });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, isDeleted: false });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign(
      {
        userId: user._id,
        companyId: user.companyId,
        role: user.role,
        name: user.name
      },
      process.env.JWT_SECRET || "dev_secret",
      { expiresIn: "8h" }
    );
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed" });
  }
});

export default router;