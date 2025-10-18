// backend/controllers/authController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { db } from "../config/db.js";
dotenv.config();

const SECRET = process.env.JWT_SECRET || "secretkey";

export const registerUser = (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });
  const hashed = bcrypt.hashSync(password, 10);

  const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
  db.query(sql, [name || null, email, hashed], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY")
        return res.status(400).json({ message: "Email already exists" });
      return res.status(500).json({ message: err.message });
    }
    const token = jwt.sign({ id: result.insertId }, SECRET, {
      expiresIn: "7d",
    });
    res.json({
      message: "Registered",
      token,
      user: { id: result.insertId, email, name },
    });
  });
};

export const loginUser = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!results || results.length === 0)
      return res.status(400).json({ message: "Invalid credentials" });
    const user = results[0];
    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });
    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "7d" });
    res.json({
      message: "Logged in",
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  });
};
