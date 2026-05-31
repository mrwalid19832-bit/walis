/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bookmark, Star, Trash2, Calendar, FileEdit, Check, BookOpen, Clock, Award } from "lucide-react";
import { ShelfBook, ShelfType, Book } from "../types";

interface ReadingStackProps {
  shelfBooks: ShelfBook[];
  onSelectBookByKey: (bookKey: string) => void;
  onRemoveFromShelf: (bookKey: string) => void;
  onUpdateNotesAndRating: (bookKey: string, rating: number, notes: string) => void;
}

export default function ReadingStack({
  shelfBooks,
  onSelectBookByKey,
  onRemoveFromShelf,
  onUpdateNotesAndRating,
}: ReadingStackProps) {
  const [activeFilter, setActiveFilter] = useState<ShelfType | "all">("all");
  const [editingBookKey, setEditingBookKey] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState("");
  const [editRating, setEditRating] = useState(0);

  const filteredBooks = activeFilter === "all"
    ? shelfBooks
    : shelfBooks.filter((b) => b.shelf === activeFilter);

  const startEditing = (sb: ShelfBook) => {
    setEditingBookKey(sb.bookKey);
    setEditNotes(sb.userNotes || "");
    setEditRating(sb.userRating || 0);
  };

  const handleSaveEdit = (bookKey: string) => {
    onUpdateNotesAndRating(bookKey, editRating, editNotes);
    setEditingBookKey(null);
  };

  const getShelfBadgeColor = (shelf: ShelfType) => {
    switch (shelf) {
      case "want": return "bg-sky-50 border-sky-200 text-sky-700";
      case "reading": return "bg-amber-50 border-amber-200 text-amber-700";
      case "completed": return "bg-emerald-50 border-emerald-200 text-emerald-700";
    }
  };

  return (
    <div id="reading-stack-section" className="bg-[#FAF9F6] border border-[#e5e0d8] rounded-2xl p-6 md:p-8 shadow-sm">
      {/* Title & header summaries */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center space-x-2 text-stone-400 font-mono text-[10px] uppercase tracking-wider font-semibold">
            <Bookmark className="w-3.5 h-3.5 text-[#c49a45]" />
            <span>My Local Library Collections</span>
          </div>
          <h2 className="font-serif font-semibold text-2xl md:text-3xl text-[#1e1c15] mt-1.5">
            My Reading Shelves
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Keep track of physical or virtual books in your library stack, annotate concepts, and review highlights.
          </p>
        </div>

        {/* Dynamic statistics overview */}
        <div className="flex items-center space-x-3 text-xs bg-white border border-[#e5e0d8] rounded-xl p-3 shadow-2xs font-mono">
          <div className="text-center px-2 border-r border-[#e5e0d8]/80">
            <span className="block font-semibold text-[#1e1c15]">{shelfBooks.length}</span>
            <span className="text-[10px] text-stone-400 uppercase">Total Items</span>
          </div>
          <div className="text-center px-2 border-r border-[#e5e0d8]/80">
            <span className="block font-semibold text-amber-600">
              {shelfBooks.filter((b) => b.shelf === "reading").length}
            </span>
            <span className="text-[10px] text-stone-400 uppercase">Reading</span>
          </div>
          <div className="text-center px-2">
            <span className="block font-semibold text-emerald-600">
              {shelfBooks.filter((b) => b.shelf === "completed").length}
            </span>
            <span className="text-[10px] text-stone-400 uppercase">Finished</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs menu */}
      <div className="flex border-b border-[#e5e0d8] space-x-6 mb-6">
        {(["all", "want", "reading", "completed"] as const).map((filter) => {
          const isSelected = activeFilter === filter;
          const count = filter === "all"
            ? shelfBooks.length
            : shelfBooks.filter((b) => b.shelf === filter).length;

          return (
            <button
              id={`filter-shelf-${filter}`}
              key={filter}
              onClick={() => {
                setActiveFilter(filter);
                setEditingBookKey(null);
              }}
              className={`pb-2.5 font-sans text-sm font-semibold relative transition-colors cursor-pointer capitalize flex items-center space-x-1.5 ${
                isSelected ? "text-[#c49a45]" : "text-stone-400 hover:text-stone-600"
              }`}
            >
              <span>{filter === "want" ? "Plan to Read" : filter}</span>
              <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded-full ${
                isSelected ? "bg-amber-100 text-[#c49a45]" : "bg-stone-100 text-stone-500"
              }`}>
                {count}
              </span>
              {isSelected && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c49a45]"
                  layoutId="reading-active-tab-indicator"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Grid of reading books */}
      <div className="relative">
        {filteredBooks.length === 0 ? (
          <div className="text-center py-16 bg-white border border-[#e5e0d8] rounded-xl p-6">
            <BookOpen className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h4 className="font-serif font-semibold text-stone-700 text-base mb-1">
              Your {activeFilter !== "all" ? `"${activeFilter}"` : ""} shelf is empty
            </h4>
            <p className="text-xs text-stone-400 max-w-sm mx-auto mb-5 text-balance">
              Find volumes of interest through the global books lookup screen and click "Shelve" to curate your reading journal lists.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredBooks.map((sb) => {
                const isEditing = editingBookKey === sb.bookKey;
                const coverUrl = sb.coverId
                  ? `https://covers.openlibrary.org/b/id/${sb.coverId}-S.jpg?default=false`
                  : null;

                return (
                  <motion.div
                    id={`shelf-book-${sb.bookKey.replace(/\//g, "-")}`}
                    key={sb.bookKey}
                    className="bg-white border border-[#e5e0d8] rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row gap-5 items-start relative hover:border-[#c49a45]/50 transition-colors"
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Tiny cover column */}
                    <div
                      onClick={() => onSelectBookByKey(sb.bookKey)}
                      className="w-12 h-18 bg-stone-100 border border-stone-200 rounded-lg overflow-hidden flex items-center justify-center shrink-0 cursor-pointer shadow-2xs"
                    >
                      {coverUrl ? (
                        <>
                          <img
                            id={`reading-cover-img-${sb.bookKey.replace(/\//g, "-")}`}
                            src={coverUrl}
                            alt={sb.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = "none";
                              const fallback = document.getElementById(`reading-fallback-${sb.bookKey.replace(/\//g, "-")}`);
                              if (fallback) {
                                fallback.style.display = "flex";
                              }
                            }}
                          />
                          <div
                            id={`reading-fallback-${sb.bookKey.replace(/\//g, "-")}`}
                            style={{ display: "none" }}
                            className="w-full h-full items-center justify-center bg-stone-100"
                          >
                            <BookOpen className="w-5 h-5 text-stone-300" />
                          </div>
                        </>
                      ) : (
                        <BookOpen className="w-5 h-5 text-stone-300" />
                      )}
                    </div>

                    {/* Book core metadata & Journal form input */}
                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full border uppercase ${getShelfBadgeColor(sb.shelf)}`}>
                          {sb.shelf === "want" ? "Plan to Read" : sb.shelf}
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>Curated: {new Date(sb.addedAt).toLocaleDateString()}</span>
                        </span>
                      </div>

                      <h3
                        onClick={() => onSelectBookByKey(sb.bookKey)}
                        className="font-serif font-semibold text-base text-[#1e1c15] mt-1.5 hover:text-[#c49a45] cursor-pointer transition-colors"
                      >
                        {sb.title}
                      </h3>
                      <p className="text-xs text-stone-500 font-sans">
                        By <span className="font-medium text-stone-700">{sb.authorName}</span>
                      </p>

                      {/* Editing state vs Viewer state */}
                      {isEditing ? (
                        <div className="mt-4 bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3">
                          <div>
                            <span className="block font-mono text-[9px] text-stone-400 font-semibold uppercase mb-1.5">
                              Personal Rating Score
                            </span>
                            <div className="flex items-center space-x-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  id={`star-edit-rating-${star}`}
                                  key={star}
                                  onClick={() => setEditRating(star)}
                                  className="text-amber-400 transition-transform hover:scale-110 cursor-pointer focus:outline-hidden"
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      star <= editRating ? "fill-amber-400 stroke-amber-400" : "text-stone-300"
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="block font-mono text-[9px] text-stone-400 font-semibold uppercase mb-1.5">
                              Personal Reading Reflections
                            </span>
                            <textarea
                              id="edit-notes-input"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              placeholder="Notes, key quotes or outlines..."
                              rows={3}
                              className="w-full bg-white text-xs p-3 border border-stone-200 rounded-lg focus:border-[#c49a45] focus:outline-hidden transition-all text-[#1e1c15] resize-none"
                            />
                          </div>

                          <div className="flex items-center justify-end space-x-2">
                            <button
                              id="cancel-edit-rating"
                              onClick={() => setEditingBookKey(null)}
                              className="text-stone-500 hover:text-[#1e1c15] font-semibold text-xs py-1 px-2.5 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              id="save-edit-rating"
                              onClick={() => handleSaveEdit(sb.bookKey)}
                              className="bg-[#1e1c15] hover:bg-stone-800 text-white font-semibold text-xs py-1.5 px-3 rounded-lg shadow-xs flex items-center space-x-1.5 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 text-[#c49a45]" />
                              <span>Save Logs</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3.5 pt-3 border-t border-stone-100/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
                          {/* Rating display and custom note extract */}
                          <div className="flex-1 space-y-1.5 md:pr-6">
                            {sb.userRating ? (
                              <div className="flex items-center space-x-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3.5 h-3.5 ${
                                      star <= (sb.userRating || 0)
                                        ? "text-amber-400 fill-amber-400"
                                        : "text-stone-200"
                                    }`}
                                  />
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-stone-400 font-mono italic block">Not rated yet</span>
                            )}

                            {sb.userNotes ? (
                              <p className="text-stone-600 bg-stone-50/70 p-3 border border-stone-100 rounded-lg font-serif italic line-clamp-2">
                                "{sb.userNotes}"
                              </p>
                            ) : (
                              <span className="text-[11px] text-stone-400/80 italic block">No journal notes written yet. Click edit log to start jotting thoughts.</span>
                            )}
                          </div>

                          {/* Individual list item actions */}
                          <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center ml-auto">
                            <button
                              id={`edit-log-btn-${sb.bookKey.replace(/\//g, "-")}`}
                              onClick={() => startEditing(sb)}
                              className="p-2 border border-[#e5e0d8] rounded-lg text-stone-500 hover:text-[#c49a45] hover:bg-stone-50 transition-colors flex items-center space-x-1 text-xs cursor-pointer"
                              title="Edit reading log and rating"
                            >
                              <FileEdit className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline font-semibold">Edit Log</span>
                            </button>

                            <button
                              id={`delete-log-btn-${sb.bookKey.replace(/\//g, "-")}`}
                              onClick={() => onRemoveFromShelf(sb.bookKey)}
                              className="p-2 border border-stone-200 hover:border-rose-200 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete book from shelves"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
