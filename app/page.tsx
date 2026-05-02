"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilePenIcon, TrashIcon, Search, Plus, Edit3 } from "lucide-react";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveNote = () => {
    if (!newNote.title.trim() || !newNote.content.trim()) return;

    if (editingId !== null) {
      setNotes(notes.map(n => n.id === editingId ? { id: editingId, ...newNote } : n));
      setEditingId(null);
    } else {
      const id = Date.now();
      setNotes([...notes, { id, ...newNote }]);
    }
    setNewNote({ title: "", content: "" });
  };

  const handleEdit = (note: Note) => {
    setNewNote({ title: note.title, content: note.content });
    setEditingId(note.id);
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this note?")) {
      setNotes(notes.filter(n => n.id !== id));
    }
  };

  if (!isMounted) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-zinc-100">
      <div className="max-w-7xl mx-auto flex gap-8 p-8">
        {/* Sidebar */}
        <div className="w-72 bg-white rounded-3xl shadow-sm h-fit p-6 sticky top-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-9 h-9 bg-black rounded-2xl flex items-center justify-center text-white text-xl">📝</div>
            <h1 className="text-2xl font-semibold">My Notes</h1>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-3 px-4 py-3 bg-zinc-100 rounded-2xl font-medium">
              📋 All Notes
            </div>
            <div className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 rounded-2xl text-zinc-600 cursor-pointer">
              ⭐ Favorites
            </div>
            <div className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 rounded-2xl text-zinc-600 cursor-pointer">
              🗑️ Trash
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 max-w-3xl">
          {/* Search */}
          <div className="relative mb-8">
            <Search className="absolute left-5 top-4 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-zinc-200 pl-14 py-4 rounded-3xl text-lg focus:outline-none focus:border-black shadow-sm"
            />
          </div>

          {/* Add Note Form */}
          <Card className="p-8 mb-10 bg-white shadow border border-zinc-100">
            <div className="space-y-5">
              <input
                type="text"
                placeholder="Note Title"
                value={newNote.title}
                onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                className="w-full px-6 py-4 border border-zinc-200 rounded-2xl text-lg focus:outline-none focus:border-black"
              />

              <textarea
                placeholder="Write your note here..."
                value={newNote.content}
                onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                className="w-full px-6 py-5 border border-zinc-200 rounded-3xl min-h-[160px] text-lg focus:outline-none focus:border-black resize-y"
              />

              <Button 
                onClick={handleSaveNote}
                className="w-full h-14 text-lg font-medium bg-black hover:bg-zinc-800 text-white rounded-2xl flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                {editingId ? "Update Note" : "Add New Note"}
              </Button>
            </div>
          </Card>

          {/* Notes Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {filteredNotes.length > 0 ? (
              filteredNotes.map((note) => (
                <Card key={note.id} className="p-7 bg-white hover:shadow-md transition-all border border-zinc-100 group">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-semibold text-xl leading-tight pr-4">{note.title}</h3>
                    
                    <div className="flex gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleEdit(note)}
                        className="hover:bg-zinc-100"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(note.id)} 
                        className="text-red-500 hover:bg-red-50"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap line-clamp-5">
                    {note.content}
                  </p>
                </Card>
              ))
            ) : (
              <div className="col-span-2 text-center py-20 text-zinc-500 text-lg">
                {searchTerm ? `No notes found for "${searchTerm}"` : "No notes yet. Create one above!"}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


