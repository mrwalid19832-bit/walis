/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { BookOpen, Bookmark, Check, Calendar, HardDrive, Eye } from "lucide-react";
import { Book, ShelfBook, ShelfType } from "../types";

interface BookCardProps {
  key?: string;
  book: Book;
  onSelect: (book: Book) => void;
  onSelectAuthor: (authorKey: string) => void;
  shelfBooks: ShelfBook[];
  onToggleShelf: (book: Book, shelf: ShelfType) => void;
  onRemoveFromShelf: (bookKey: string) => void;
}

export default function BookCard({
  book,
  onSelect,
  onSelectAuthor,
  shelfBooks,
  onToggleShelf,
  onRemoveFromShelf,
}: BookCardProps) {
  const [showShelfMenu, setShowShelfMenu] = useState(false);
  const currentShelfItem = shelfBooks.find((sb) => sb.bookKey === book.key);

  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg?default=false`
    : null;

  const authorName = book.author_name && book.author_name.length > 0
    ? book.author_name[0]
    : "Unknown Author";

  const authorKey = book.author_key && book.author_key.length > 0
    ? book.author_key[0]
    : null;

  // Stable color generator for the procedurally generated book covers based on title
  const getCoverBgClass = (id: string) => {
    const hash = id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colors = [
      "from-amber-800 to-amber-950 text-amber-100 border-amber-900/40",
      "from-stone-800 to-stone-950 text-stone-100 border-stone-900/40",
      "from-emerald-800 to-emerald-950 text-emerald-100 border-emerald-900/40",
      "from-blue-800 to-blue-950 text-blue-100 border-blue-900/40",
      "from-rose-800 to-rose-950 text-rose-100 border-rose-900/40",
      "from-indigo-800 to-indigo-950 text-indigo-100 border-indigo-900/40",
    ];
    return colors[hash % colors.length];
  };

  const coverBg = getCoverBgClass(book.key);

  return (
    <motion.div
      id={`book-card-${book.key.replace(/\//g, "-")}`}
      className="bg-[#fbfbfa] rounded-xl border border-[#e5e0d8] shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col group h-full relative"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
    >
      {/* Cover Image / Fallback block */}
      <div className="relative aspect-[3/4] w-full bg-[#f4eff6] overflow-hidden border-b border-[#e5e0d8] flex items-center justify-center">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300 pointer-events-none"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Fail gracefully if cover can't load
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
              const backup = document.getElementById(`backup-cover-${book.key.replace(/\//g, "-")}`);
              if (backup) backup.style.display = "flex";
            }}
          />
        ) : null}

        {/* Dynamic decorative procedurally styled book cover fallback */}
        <div
          id={`backup-cover-${book.key.replace(/\//g, "-")}`}
          style={{ display: coverUrl ? "none" : "flex" }}
          className={`absolute inset-0 bg-gradient-to-b ${coverBg} p-5 flex flex-col justify-between text-center select-none`}
        >
          {/* Top Spine Decal */}
          <div className="flex items-center justify-center space-x-1.5 opacity-70">
            <BookOpen className="w-4 h-4" />
            <span className="font-mono text-[9px] tracking-widest uppercase">Open Lib Edition</span>
          </div>

          {/* Central Title/Author Frame */}
          <div className="my-[#2px] px-1 py-3 border border-current/25 bg-black/10 rounded-md backdrop-blur-xs">
            <h4 className="font-serif font-semibold text-sm leading-tight line-clamp-3 mb-1.5 text-balance">
              {book.title}
            </h4>
            <p className="font-mono text-[10px] tracking-tight opacity-90 line-clamp-1 italic">
              {authorName}
            </p>
          </div>

          {/* Bottom Decal */}
          <div className="flex flex-col items-center opacity-65 text-[9px] font-mono leading-none">
            <div className="w-6 h-[1.5px] bg-current mb-1" />
            {book.first_publish_year ? `EST. ${book.first_publish_year}` : "CLASSIC VOLUME"}
          </div>
        </div>

        {/* Shelf status tag (absolute) */}
        {currentShelfItem && (
          <div className="absolute top-2.5 right-2.5 z-10 flex items-center space-x-1 bg-[#1e1c15] text-[#FAF9F6] text-[10px] font-medium py-1 px-2.5 rounded-full shadow-xs border border-[#4a473f]">
            <Check className="w-3 h-3 text-[#c49a45]" />
            <span className="capitalize">
              {currentShelfItem.shelf === "want" ? "Want to Read" : currentShelfItem.shelf === "reading" ? "Reading" : "Finished"}
            </span>
          </div>
        )}

        {/* Hover action overlay */}
        <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center space-x-2.5">
          <button
            id={`view-details-${book.key.replace(/\//g, "-")}`}
            onClick={() => onSelect(book)}
            className="bg-[#FAF9F6] hover:bg-[#eae6de] text-[#1e1c15] font-medium text-xs py-2 px-3.5 rounded-lg shadow-sm flex items-center space-x-1.5 transition-all transform hover:scale-105"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>
        </div>
      </div>

      {/* Info Description Block */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3
            onClick={() => onSelect(book)}
            className="font-serif font-semibold text-[#1e1c15] text-base leading-snug line-clamp-2 hover:text-[#c49a45] cursor-pointer transition-colors text-balance"
            title={book.title}
          >
            {book.title}
          </h3>

          {/* Author Name clickable link */}
          <div className="mt-1">
            {authorKey ? (
              <button
                id={`author-key-${book.key.replace(/\//g, "-")}`}
                onClick={() => onSelectAuthor(authorKey)}
                className="text-left font-sans text-xs text-stone-500 hover:text-[#c49a45] hover:underline"
              >
                By <span className="font-medium text-stone-600 pointer-events-none">{authorName}</span>
              </button>
            ) : (
              <span className="font-sans text-xs text-stone-500">By {authorName}</span>
            )}
          </div>

          <div className="flex items-center space-x-3 mt-2 text-[11px] text-stone-400 font-mono">
            {book.first_publish_year && (
              <span className="flex items-center space-x-1" title="First publication year">
                <Calendar className="w-3.5 h-3.5" />
                <span>{book.first_publish_year}</span>
              </span>
            )}
            {book.edition_count && (
              <span className="flex items-center space-x-1" title="Editions published">
                <HardDrive className="w-3.5 h-3.5" />
                <span>{book.edition_count} {book.edition_count === 1 ? "edition" : "editions"}</span>
              </span>
            )}
          </div>

          {/* Core subjects pills banner */}
          {book.subject && book.subject.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {book.subject.slice(0, 2).map((sub, i) => (
                <span
                  key={`${sub}-${i}`}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-600 text-[9px] px-2 py-0.5 rounded-full transition-colors cursor-default"
                >
                  {sub.split(" (")[0]}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Shelf Operations Footer */}
        <div className="mt-4 pt-3.5 border-t border-[#e5e0d8]/60 relative flex items-center justify-between">
          <button
            id={`bookshelf-toggle-${book.key.replace(/\//g, "-")}`}
            onClick={() => onSelect(book)}
            className="text-[11px] font-semibold text-[#c49a45] hover:text-[#a07a30] flex items-center space-x-1 transition-colors"
          >
            <span>Full Profile</span>
          </button>

          <div className="relative">
            <button
              id={`shelf-menu-btn-${book.key.replace(/\//g, "-")}`}
              onClick={() => setShowShelfMenu(!showShelfMenu)}
              className={`text-[11px] font-medium py-1.5 px-3 rounded-lg border transition-all flex items-center space-x-1.5 shadow-2xs ${
                currentShelfItem
                  ? "bg-[#FAF9F6] border-[#c49a45] text-[#c49a45]"
                  : "bg-stone-50 hover:bg-[#fafafa] border-[#e5e0d8] text-stone-700"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{currentShelfItem ? "On Shelf" : "Shelve"}</span>
            </button>

            {/* Shelf Actions Floating Dropdown */}
            {showShelfMenu && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowShelfMenu(false)}
                />
                <div className="absolute right-0 bottom-full mb-1.5 w-40 bg-[#FAF9F6] border border-[#e5e0d8] rounded-xl shadow-lg py-1.5 z-35 flex flex-col font-sans text-xs">
                  <div className="px-2.5 py-1 text-[10px] text-stone-400 font-semibold uppercase tracking-wider font-mono">
                    Shelve Book
                  </div>
                  <button
                    id={`shelf-want-${book.key.replace(/\//g, "-")}`}
                    onClick={() => {
                      onToggleShelf(book, "want");
                      setShowShelfMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-stone-100 flex items-center justify-between transition-colors ${
                      currentShelfItem?.shelf === "want" ? "text-[#c49a45] font-semibold" : "text-stone-700"
                    }`}
                  >
                    <span>Plan to Read</span>
                    {currentShelfItem?.shelf === "want" && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    id={`shelf-reading-${book.key.replace(/\//g, "-")}`}
                    onClick={() => {
                      onToggleShelf(book, "reading");
                      setShowShelfMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-stone-100 flex items-center justify-between transition-colors ${
                      currentShelfItem?.shelf === "reading" ? "text-[#c49a45] font-semibold" : "text-stone-700"
                    }`}
                  >
                    <span>Currently Reading</span>
                    {currentShelfItem?.shelf === "reading" && <Check className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    id={`shelf-completed-${book.key.replace(/\//g, "-")}`}
                    onClick={() => {
                      onToggleShelf(book, "completed");
                      setShowShelfMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-stone-100 flex items-center justify-between transition-colors ${
                      currentShelfItem?.shelf === "completed" ? "text-[#c49a45] font-semibold" : "text-stone-700"
                    }`}
                  >
                    <span>Completed</span>
                    {currentShelfItem?.shelf === "completed" && <Check className="w-3.5 h-3.5" />}
                  </button>

                  {currentShelfItem && (
                    <>
                      <div className="h-[1px] bg-[#e5e0d8]/80 my-1.5" />
                      <button
                        id={`shelf-remove-${book.key.replace(/\//g, "-")}`}
                        onClick={() => {
                          onRemoveFromShelf(book.key);
                          setShowShelfMenu(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-rose-600 hover:bg-rose-50 font-medium transition-colors"
                      >
                        Remove from Shelf
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
