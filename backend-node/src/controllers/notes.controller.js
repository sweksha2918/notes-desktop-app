import { Note } from "../models/Note.js";
import { publishEvent } from "../services/redisPublisher.js";

// Add a note
export async function addNote(req, res) {
  try {
    const userId = req.user.sub; // from JWT
    const { title = "", content = "" } = req.body;

    const note = await Note.create({ userId, title, content });

    // 🔥 Publish event to Redis for WebSocket broadcasting
    await publishEvent("note_created", {
      id: note._id,
      userId: note.userId,
      title: note.title,
      content: note.content,
      createdAt: note.createdAt,
    });

    res.status(201).json({ note });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add note" });
  }
}

// List notes with pagination
export async function listNotes(req, res) {
  try {
    const user = req.user; // { sub, username, role }
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || "20", 10)));

    const filter = user.role === "admin" ? {} : { userId: user.sub };

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Note.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Note.countDocuments(filter),
    ]);

    res.json({
      items,
      page,
      limit,
      total,
      hasMore: skip + items.length < total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch notes" });
  }
}

// Update a note
export async function updateNote(req, res) {
  try {
    const userId = req.user.sub;
    const { id } = req.params;
    const { title, content } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId },
      { title, content },
      { new: true }
    );

    if (!note) return res.status(404).json({ message: "Note not found" });

    // 🔥 Publish update event
    await publishEvent("note_updated", {
      id: note._id,
      userId: note.userId,
      title: note.title,
      content: note.content,
      updatedAt: note.updatedAt,
    });

    res.json({ note });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update note" });
  }
}

// Delete a note
export async function deleteNote(req, res) {
  try {
    const userId = req.user.sub;
    const { id } = req.params;

    const note = await Note.findOneAndDelete({ _id: id, userId });
    if (!note) return res.status(404).json({ message: "Note not found" });

    // 🔥 Publish delete event
    await publishEvent("note_deleted", {
      id: note._id,
      userId: note.userId,
    });

    res.json({ message: "Note deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete note" });
  }
}
