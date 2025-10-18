// backend/controllers/formController.js
import { db } from "../config/db.js";
import * as yup from "yup";

const entrySchema = yup.object({
  name: yup.string().required(),
  country: yup.string().required(),
  gender: yup.string().required(),
  hobbies: yup.array().of(yup.string()).required(),
});

export const getEntries = (req, res) => {
  db.query(
    "SELECT * FROM form_entries ORDER BY created_at DESC",
    (err, results) => {
      if (err) return res.status(500).json({ message: err.message });
      // parse hobbies if stored as JSON string
      const normalized = results.map((r) => {
        let hobbies = [];
        try {
          hobbies = JSON.parse(r.hobbies || "[]");
        } catch {
          hobbies = [];
        }
        return { ...r, hobbies };
      });
      res.json(normalized);
    }
  );
};

export const addEntry = async (req, res) => {
  try {
    const payload = { ...req.body };
    // ensure hobbies is array
    if (!Array.isArray(payload.hobbies))
      payload.hobbies = payload.hobbies ? [payload.hobbies] : [];
    await entrySchema.validate(payload);
    // business logic example: amount negative not allowed (if had amount)
    // Insert into DB
    const sql =
      "INSERT INTO form_entries (name, country, gender, hobbies, user_id) VALUES (?, ?, ?, ?, ?)";
    const hobbiesStr = JSON.stringify(payload.hobbies);
    const userId = req.userId || null;
    db.query(
      sql,
      [payload.name, payload.country, payload.gender, hobbiesStr, userId],
      (err, result) => {
        if (err) return res.status(500).json({ message: err.message });
        // return created object
        const created = {
          id: result.insertId,
          name: payload.name,
          country: payload.country,
          gender: payload.gender,
          hobbies: payload.hobbies,
          user_id: userId,
        };
        res.status(201).json(created);
      }
    );
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateEntry = async (req, res) => {
  const { id } = req.params;
  try {
    const payload = { ...req.body };
    if (!Array.isArray(payload.hobbies))
      payload.hobbies = payload.hobbies ? [payload.hobbies] : [];
    await entrySchema.validate(payload);
    // optional: check owner if req.userId and entry has user_id (skipped for public)
    const sql =
      "UPDATE form_entries SET name=?, country=?, gender=?, hobbies=? WHERE id=?";
    db.query(
      sql,
      [
        payload.name,
        payload.country,
        payload.gender,
        JSON.stringify(payload.hobbies),
        id,
      ],
      (err) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json({ message: "Updated" });
      }
    );
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteEntry = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM form_entries WHERE id = ?";
  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: "Deleted" });
  });
};
