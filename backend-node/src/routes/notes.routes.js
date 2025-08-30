import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import {
  addNote,
  listNotes,
  updateNote,
  deleteNote,
} from "../controllers/notes.controller.js";

const router = Router();

// All routes require authentication
router.use(authMiddleware);

//  Create a new note
router.post("/", addNote);

//  List notes with pagination
router.get("/", listNotes);

//  Update a note by ID
router.put("/:id", updateNote);

//  Delete a note by ID
router.delete("/:id", deleteNote);

export default router;
