/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Star, Calendar, Bookmark, FileText, Check, Loader2, Globe, Heart } from "lucide-react";
import { Book, ShelfBook, ShelfType } from "../types";

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onSelectAuthor: (authorKey: string) => void;
  shelfBooks: ShelfBook[];
  onToggleShelf: (book: Book, shelf: ShelfType) => void;
  onRemoveFromShelf: (bookKey: string) => void;
  onUpdateNotesAndRating: (bookKey: string, rating: number, notes: string) => void;
}

interface WorksDetails {
  description?: string | { type: string; value: string };
  covers?: number[];
  first_publish_date?: string;
  subjects?: string[];
}

export default function BookDetailModal({
  book,
  onClose,
  onSelectAuthor,
  shelfBooks,
  onToggleShelf,
  onRemoveFromShelf,
  onUpdateNotesAndRating,
}: BookDetailModalProps) {
  const [details, setDetails] = useState<WorksDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"about" | "review">("about");

  const shelfItem = book ? shelfBooks.find((sb) => sb.bookKey === book.key) : null;
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState(0);

  // Sync state with matching shelf details when book or shelfItem changes
  useEffect(() => {
    if (shelfItem) {
      setNotes(shelfItem.userNotes || "");
      setRating(shelfItem.userRating || 0);
    } else {
      setNotes("");
      setRating(0);
    }
  }, [book, shelfItem]);

  // Query details from Open Library API when book state is mounted
  useEffect(() => {
    if (!book) {
      setDetails(null);
      return;
    }

    setLoading(true);
    setDetails(null);

    const controller = new AbortController();
    fetch(`https://openlibrary.org${book.key}.json`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Could not load details");
        return res.json();
      })
      .then((data) => {
        setDetails(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error(err);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [book]);

  if (!book) return null;

  const authorName = book.author_name && book.author_name.length > 0
    ? book.author_name[0]
    : "Unknown Author";

  const authorKey = book.author_key && book.author_key.length > 0
    ? book.author_key[0]
    : null;

  // Process the description which can be string or nested object
  const getDescriptionText = () => {
    if (!details?.description) return "No official synopsis or description has been provided by the Open Library contributors yet.";
    if (typeof details.description === "string") return details.description;
    return details.description.value;
  };

  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg?default=false`
    : null;

  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateNotesAndRating(book.key, rating, notes);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto font-sans flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          id="detail-modal-backdrop"
          className="fixed inset-0 bg-[#1e1c15]/60 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal Sheet panel */}
        <motion.div
          id="detail-modal-content"
          className="relative bg-[#fcfcfa] border border-[#e5e0d8] rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
          initial={{ opacity: 0, scale: 0.95, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 24 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
        >
          {/* Close button (Absolute corner) */}
          <button
            id="close-detail-modal"
            onClick={onClose}
            className="absolute top-4 right-4 z-40 bg-stone-100 hover:bg-[#FAF9F6] text-[#1e1c15] p-2 rounded-full border border-stone-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left panel: Book Spine Jacket */}
          <div className="w-full md:w-1/3 bg-[#FAF8F2] border-b md:border-b-0 md:border-r border-[#e5e0d8] p-6 flex flex-col items-center justify-start shrink-0">
            <div className="w-full max-w-[200px] aspect-[3/4] rounded-xl overflow-hidden border border-[#e5e0d8] bg-stone-100 shadow-md flex items-center justify-center relative mb-5">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={book.title}
                  className="w-full h-full object-cover pointer-events-none"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-b from-stone-800 to-stone-950 text-stone-100 p-4 text-center flex flex-col justify-between">
                  <div className="flex items-center justify-center space-x-1 opacity-70">
                    <Bookmark className="w-3 h-3 text-[#c49a45]" />
                    <span className="font-mono text-[8px] tracking-wider uppercase">ARCHIVE CORPUS</span>
                  </div>
                  <h4 className="font-serif font-semibold text-xs leading-tight line-clamp-3">
                    {book.title}
                  </h4>
                  <p className="font-mono text-[8px] tracking-tight opacity-75 line-clamp-1 italic">
                    {authorName}
                  </p>
                </div>
              )}
            </div>

            {/* Quick shelf status toggle panel */}
            <div className="w-full space-y-2">
              <h5 className="font-mono text-[10px] tracking-wider text-stone-400 font-semibold uppercase">
                Library Actions
              </h5>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  id="toggle-shelf-want"
                  onClick={() => onToggleShelf(book, "want")}
                  className={`py-2 px-2.5 text-xs font-medium rounded-lg text-center border transition-all flex items-center justify-center space-x-1 ${
                    shelfItem?.shelf === "want"
                      ? "bg-[#1e1c15] text-[#FAF9F6] border-[#1e1c15]"
                      : "bg-white text-[#1e1c15] hover:bg-stone-50 border-[#e5e0d8]"
                  }`}
                >
                  <Bookmark className="w-3 h-3 text-[#c49a45]" />
                  <span>Plan to Read</span>
                </button>

                <button
                  id="toggle-shelf-reading"
                  onClick={() => onToggleShelf(book, "reading")}
                  className={`py-2 px-2.5 text-xs font-medium rounded-lg text-center border transition-all flex items-center justify-center space-x-1 ${
                    shelfItem?.shelf === "reading"
                      ? "bg-[#1e1c15] text-[#FAF9F6] border-[#1e1c15]"
                      : "bg-white text-[#1e1c15] hover:bg-stone-50 border-[#e5e0d8]"
                  }`}
                >
                  <Star className="w-3 h-3 text-[#c49a45]" />
                  <span>Reading</span>
                </button>
              </div>

              <button
                id="toggle-shelf-completed"
                onClick={() => onToggleShelf(book, "completed")}
                className={`w-full py-2 px-3 text-xs font-medium rounded-lg text-center border transition-all flex items-center justify-center space-x-1.5 ${
                  shelfItem?.shelf === "completed"
                    ? "bg-[#1e1c15] text-[#FAF9F6] border-[#1e1c15]"
                    : "bg-[#FAF9F6] text-stone-700 hover:bg-[#eae6de] border-[#c49a45]"
                }`}
              >
                <Check className="w-3.5 h-3.5 text-[#c49a45]" />
                <span>Mark as Finished Book</span>
              </button>

              {shelfItem && (
                <button
                  id="remove-item-shelf"
                  onClick={() => onRemoveFromShelf(book.key)}
                  className="w-full py-1.5 text-center text-stone-500 hover:text-rose-600 text-[10px] uppercase tracking-wider font-mono transition-colors"
                >
                  Remove item from shelf
                </button>
              )}

              <div className="pt-3 border-t border-[#e5e0d8] flex items-center justify-center">
                <a
                  id="open-library-work-link"
                  href={`https://openlibrary.org${book.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 font-mono text-[9px] text-[#c49a45] hover:text-stone-800 transition-colors uppercase tracking-widest font-semibold"
                >
                  <Globe className="w-2.5 h-2.5" />
                  <span>Open Library Catalog</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right panel: Meta and tabs details container */}
          <div className="flex-1 p-6 overflow-y-auto flex flex-col h-full bg-[#fcfcfa]">
            <div className="mb-4 pr-8">
              <h2 className="font-serif font-semibold text-[#1e1c15] text-xl leading-tight md:text-2xl">
                {book.title}
              </h2>

              <div className="mt-1 flex items-center flex-wrap gap-2 text-sm text-stone-500">
                {authorKey ? (
                  <button
                    id="modal-author-link"
                    onClick={() => {
                      onSelectAuthor(authorKey);
                      onClose();
                    }}
                    className="hover:text-[#c49a45] hover:underline text-left"
                  >
                    By <span className="font-medium text-stone-800">{authorName}</span>
                  </button>
                ) : (
                  <span>By {authorName}</span>
                )}
                <span className="text-stone-300">•</span>
                {book.first_publish_year && (
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>First Published: {book.first_publish_year}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Elegant detail tab buttons */}
            <div className="flex border-b border-[#e5e0d8] space-x-6 mb-4">
              <button
                id="tab-btn-about"
                onClick={() => setActiveTab("about")}
                className={`pb-2.5 font-sans text-sm font-semibold relative transition-colors ${
                  activeTab === "about" ? "text-[#c49a45]" : "text-stone-400 hover:text-stone-600"
                }`}
              >
                About this Volume
                {activeTab === "about" && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c49a45]"
                    layoutId="modal-active-tab-indicator"
                  />
                )}
              </button>

              <button
                id="tab-btn-review"
                onClick={() => setActiveTab("review")}
                className={`pb-2.5 font-sans text-sm font-semibold relative transition-colors flex items-center space-x-1.5 ${
                  activeTab === "review" ? "text-[#c49a45]" : "text-stone-400 hover:text-stone-600"
                }`}
              >
                <span>My Reading Log</span>
                {shelfItem && <span className="w-1.5 h-1.5 rounded-full bg-[#c49a45]" />}
                {activeTab === "review" && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c49a45]"
                    layoutId="modal-active-tab-indicator"
                  />
                )}
              </button>
            </div>

            {/* Display relevant tab context */}
            <div className="flex-1 flex flex-col justify-between">
              {activeTab === "about" ? (
                <div className="space-y-4">
                  {/* Dynamic API Description block */}
                  <div>
                    <h4 className="font-mono text-[10px] tracking-wider text-stone-400 font-bold uppercase mb-1.5 flex items-center space-x-1">
                      <FileText className="w-3 h-3" />
                      <span>Synopses & Abstract</span>
                    </h4>

                    {loading ? (
                      <div className="flex items-center space-x-2 py-4 text-stone-500 font-mono text-xs">
                        <Loader2 className="w-4 h-4 animate-spin text-[#c49a45]" />
                        <span>Fetching index data from Open Library...</span>
                      </div>
                    ) : (
                      <p className="text-[#1e1c15] text-sm leading-relaxed whitespace-pre-wrap font-serif italic text-justify pr-2 bg-stone-50/50 p-3 rounded-lg border border-stone-100">
                        {getDescriptionText()}
                      </p>
                    )}
                  </div>

                  {/* Core details table */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-3 border-t border-[#e5e0d8]/50 text-xs">
                    {book.edition_count && (
                      <div>
                        <span className="block font-mono text-[10px] text-stone-400 font-semibold uppercase">Total Printings</span>
                        <span className="font-sans text-stone-800 font-medium">{book.edition_count} editions referenced</span>
                      </div>
                    )}
                    {book.language && book.language.length > 0 && (
                      <div>
                        <span className="block font-mono text-[10px] text-stone-400 font-semibold uppercase mb-0.5">Languages</span>
                        <span className="font-sans text-stone-800 font-medium uppercase">{book.language.slice(0, 3).join(", ")}</span>
                      </div>
                    )}
                    {book.publisher && book.publisher.length > 0 && (
                      <div className="col-span-2">
                        <span className="block font-mono text-[10px] text-stone-400 font-semibold uppercase">Key Publishers</span>
                        <span className="font-sans text-stone-800 font-medium line-clamp-1">{book.publisher.slice(0, 4).join(", ")}</span>
                      </div>
                    )}
                    {book.isbn && book.isbn.length > 0 && (
                      <div className="col-span-2">
                        <span className="block font-mono text-[10px] text-stone-400 font-semibold uppercase">Standard Identifiers (ISBN)</span>
                        <span className="font-mono text-stone-600 truncate block">{book.isbn.slice(0, 4).join(", ")}</span>
                      </div>
                    )}
                  </div>

                  {/* Subjects pill catalog */}
                  {book.subject && book.subject.length > 0 && (
                    <div className="pt-3 border-t border-[#e5e0d8]/50">
                      <span className="block font-mono text-[10px] text-stone-400 font-semibold uppercase mb-1.5">Categorized Subjects</span>
                      <div className="flex flex-wrap gap-1">
                        {book.subject.slice(0, 10).map((sub, idx) => (
                          <span
                            key={`${sub}-${idx}`}
                            className="bg-stone-50 border border-stone-200 text-stone-600 text-[10px] px-2 py-0.5 rounded-md hover:border-[#c49a45] transition-colors cursor-default"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {!shelfItem ? (
                    <div className="bg-[#FAF8F2] border border-[#e5e0d8] rounded-xl p-5 text-center flex flex-col items-center justify-center text-[#1e1c15]">
                      <Bookmark className="w-8 h-8 text-stone-300 mb-2.5" />
                      <h4 className="font-serif font-semibold text-sm mb-1">Item Not Shelved</h4>
                      <p className="text-xs text-stone-500 max-w-xs mb-4">
                        Please add this volume to your "Plan to Read", "Currently Reading", or "Completed" shelves to activate journaling logs.
                      </p>
                      <div className="flex space-x-2">
                        <button
                          id="quick-shelve-want"
                          onClick={() => onToggleShelf(book, "want")}
                          className="bg-[#1e1c15] text-[#FAF9F6] text-xs font-semibold py-1.5 px-3 rounded-md transition-shadow hover:shadow-xs cursor-pointer"
                        >
                          Shelve Item
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSaveNotes} className="space-y-4">
                      {/* Rating star widgets */}
                      <div>
                        <label className="block font-mono text-[10px] text-stone-400 font-semibold uppercase mb-1.5">
                          My Personal Score / Rating
                        </label>
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              id={`star-rating-${star}`}
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              className="text-amber-400 hover:scale-110 transition-transform cursor-pointer focus:outline-hidden"
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  star <= rating ? "fill-amber-400 stroke-amber-400" : "text-stone-300"
                                }`}
                              />
                            </button>
                          ))}
                          {rating > 0 && (
                            <span className="font-mono text-xs text-stone-500 ml-2">({rating} / 5 stars)</span>
                          )}
                        </div>
                      </div>

                      {/* Journals text pad */}
                      <div>
                        <label className="block font-mono text-[10px] text-stone-400 font-semibold uppercase mb-1.5">
                          Personal Reading Notes & Reflections
                        </label>
                        <textarea
                          id="user-notes-textpad"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Write down quotes, chapter impressions, analyses, or reading progress memories..."
                          rows={5}
                          className="w-full bg-stone-50 hover:bg-stone-50/70 focus:bg-white text-sm text-[#1e1c15] rounded-xl border border-stone-200 focus:border-[#c49a45] p-3.5 focus:outline-hidden transition-all resize-none"
                        />
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-[10px] text-stone-400 font-mono">
                          Saved locally on: {new Date(shelfItem.addedAt).toLocaleDateString()}
                        </span>
                        <button
                          id="save-reading-log"
                          type="submit"
                          className="bg-[#1e1c15] hover:bg-stone-800 text-[#FAF9F6] font-semibold text-xs py-2 px-4 rounded-xl shadow-xs transition-colors flex items-center space-x-1"
                        >
                          <Check className="w-3.5 h-3.5 text-[#c49a45]" />
                          <span>Update Reading Log</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
