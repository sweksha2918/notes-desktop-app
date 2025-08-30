import { useEffect, useState } from "react";
import api from "../api";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const loadNotes = async () => {
    try {
      const res = await api.get("/notes");
      setNotes(res.data.items || []);
    } catch (err) {
      console.error("Failed to fetch notes", err);
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    try {
      await api.post("/notes", { title, content });
      setTitle("");
      setContent("");
      loadNotes();
    } catch (err) {
      console.error("Failed to add note", err);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  return (
    <div>
      <h2>Your Notes</h2>
      <form onSubmit={addNote}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <br />
        <textarea
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <br />
        <button type="submit">Add Note</button>
      </form>

      <ul>
        {notes.map((n) => (
          <li key={n._id}>
            <b>{n.title}</b>: {n.content}
          </li>
        ))}
      </ul>
    </div>
  );
}
