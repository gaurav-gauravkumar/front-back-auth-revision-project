// backend/routes/formRoutes.js
import express from "express";
import {
  getEntries,
  addEntry,
  updateEntry,
  deleteEntry,
} from "../controllers/formController.js";
import auth from "../middleware/auth.js"; // optional: protect add/update/delete

const router = express.Router();

router.get("/", getEntries);
router.post("/", auth, addEntry); // protect create (requires login)
router.put("/:id", auth, updateEntry); // protect update
router.delete("/:id", auth, deleteEntry); // protect delete

export default router;
