"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilePenIcon, TrashIcon } from "lucide-react";

import { Note } from "@/types";
import { useLocalStorage } from "@/hooks/useLocalStorage";

const defaultNotes: Note[] = [
  { id: 1, title: "Grocery List", content: "Milk, Eggs, Bread, Apples" },
  { id: 2, title: "Meeting Notes", content: "Discuss timeline, assign tasks" },
  { id: 3, title: "App Idea", content: "Build a note-taking app with clean UI" },
];

export default function NotesApp() {
  const [notes, setNotes] = useLocalStorage<Note[]>("notes", defaultNotes);
  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleAddNote = () => {
    if (!newNote.title.trim() || !newNote.content.trim()) return;

    const id = Date.now();
    setNotes([...notes, { id, ...newNote }]);
    setNewNote({ title: "", content: "" });
  };

  const handleEditNote = (id: number) => {
    const found = notes.find((n) => n.id === id);
    if (!found) return;
    setNewNote({ title: found.title, content: found.content });
    setEditingId(id);
  };

  const handleUpdateNote = () => {
    if (editingId === null || !newNote.title.trim() || !newNote.content.trim()) return;

    setNotes(
      notes.map((n) =>
        n.id === editingId ? { id: editingId, ...newNote } : n
      )
    );
    setEditingId(null);
    setNewNote({ title: "", content: "" });
  };

  const handleDelete = (id: number) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  if (!isMounted) return <div className="p-6">Loading notes...</div>;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-10">📝 My Notes</h1>

        <Card className="p-6 mb-10">
          <input
            type="text"
            placeholder="Note Title"
            value={newNote.title}
            onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
            className="w-full p-4 border rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />

          <textarea
            placeholder="Write your note here..."
            value={newNote.content}
            onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
            className="w-full p-4 border rounded-xl mt-4 min-h-[140px] focus:outline-none focus:ring-2 focus:ring-primary"
            rows={5}
          />

          <Button
            onClick={editingId === null ? handleAddNote : handleUpdateNote}
            className="mt-6 w-full text-lg py-6"
            size="lg"
          >
            {editingId === null ? "➕ Add New Note" : "💾 Update Note"}
          </Button>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <Card key={note.id} className="p-6 hover:shadow-lg transition-all">
              <div className="flex justify-between items-start mb-4">
                <h2 className="font-semibold text-xl line-clamp-1">{note.title}</h2>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditNote(note.id)}
                  >
                    <FilePenIcon className="w-5 h-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(note.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              <p className="text-muted-foreground whitespace-pre-wrap line-clamp-4">
                {note.content}
              </p>
            </Card>
          ))}
        </div>

        {notes.length === 0 && (
          <p className="text-center text-muted-foreground mt-12 text-lg">
            No notes yet. Create one above!
          </p>
        )}
      </div>
    </div>
  );
}
