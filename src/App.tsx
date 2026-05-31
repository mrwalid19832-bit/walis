/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Search,
  BookOpen,
  Bookmark,
  Landmark,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Library as LibraryIcon,
  RefreshCw,
  HelpCircle,
  Clock,
  ArrowRight
} from "lucide-react";
import { Book, ShelfBook, ShelfType } from "./types";
import BookCard from "./components/BookCard";
import BookDetailModal from "./components/BookDetailModal";
import AuthorProfileModal from "./components/AuthorProfileModal";
import LibrariesExplorer from "./components/LibrariesExplorer";
import ReadingStack from "./components/ReadingStack";

const PRESET_GENRES = [
  { id: "fantasy", name: "Fantasy", icon: "🐉", color: "from-amber-50 to-amber-100 border-amber-200 text-amber-900" },
  { id: "science_fiction", name: "Sci-Fi", icon: "🌌", color: "from-sky-50 to-sky-100 border-sky-200 text-sky-900" },
  { id: "mystery", name: "Mystery", icon: "🕵️", color: "from-stone-100 to-stone-200 border-stone-300 text-stone-900" },
  { id: "history", name: "History", icon: "🏛️", color: "from-orange-50 to-orange-100 border-orange-200 text-orange-900" },
  { id: "science", name: "Science", icon: "🧬", color: "from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-900" },
  { id: "classics", name: "Classics", icon: "🎭", color: "from-rose-50 to-rose-100 border-rose-200 text-rose-900" },
  { id: "art", name: "Art & Arts", icon: "🎨", color: "from-violet-50 to-violet-100 border-violet-200 text-violet-900" },
  { id: "biography", name: "Biography", icon: "👤", color: "from-indigo-50 to-indigo-100 border-indigo-200 text-indigo-900" },
];

const HOMEPAGE_CATEGORIES = [
  { id: "fantasy", name: "Fantasy", icon: "🐉", subjectQuery: "fantasy", description: "Mythical quests, epic wizardry, and legendary chronicles" },
  { id: "science_fiction", name: "Sci-Fi & Cosmic Worlds", icon: "🌌", subjectQuery: "science_fiction", description: "Futuristic space odysseys, cybernetic societies, and high technology" },
  { id: "mystery", name: "Mystery & Thrillers", icon: "🕵️", subjectQuery: "mystery", description: "Suspenseful detective cases, thriller investigations, and crime solutions" },
  { id: "history", name: "History & Archives", icon: "🏛️", subjectQuery: "history", description: "Chronicled records, antique narratives, and historic turning points" }
];

const THE_LIBRARY_BOOK_DATA = {
  key: "/works/OL17376332W",
  title: "The Library Book",
  author_name: ["Susan Orlean"],
  author_key: ["OL33421A"],
  first_publish_year: 2018,
  cover_i: 8645511, // Open Library Cover ID for The Library Book
  subject: ["Libraries", "Los Angeles Public Library", "Arson investigation", "History", "Books and reading"],
  edition_count: 36
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"search" | "libraries" | "shelves">("search");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<"all" | "title" | "author" | "subject">("all");
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [displayedQuery, setDisplayedQuery] = useState("Popular volumes");

  // Selection states
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedAuthorKey, setSelectedAuthorKey] = useState<string | null>(null);

  // Category preview states
  const [categoryPreviews, setCategoryPreviews] = useState<Record<string, Book[]>>({});
  const [loadingPreviews, setLoadingPreviews] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Personal library shelf reading list state (cached in localStorage)
  const [shelfBooks, setShelfBooks] = useState<ShelfBook[]>(() => {
    const saved = localStorage.getItem("online_book_library_shelf");
    return saved ? JSON.parse(saved) : [];
  });

  // Sync with storage automatically
  useEffect(() => {
    localStorage.setItem("online_book_library_shelf", JSON.stringify(shelfBooks));
  }, [shelfBooks]);

  // Fetch homepage curation categories on mount
  useEffect(() => {
    setLoadingPreviews(true);
    const fetchPromises = HOMEPAGE_CATEGORIES.map((cat) => {
      const url = new URL("https://openlibrary.org/search.json");
      url.searchParams.append("subject", cat.subjectQuery);
      url.searchParams.append("limit", "5");
      url.searchParams.append(
        "fields",
        "key,title,author_name,first_publish_year,cover_edition_key,cover_i,subject,author_key,isbn,edition_count"
      );
      return fetch(url.toString())
        .then((res) => {
          if (!res.ok) throw new Error(`Fetch failed for ${cat.id}`);
          return res.json();
        })
        .then((data) => ({ id: cat.id, books: data.docs || [] }))
        .catch((err) => {
          console.error(`Failed to fetch category ${cat.id}:`, err);
          return { id: cat.id, books: [] };
        });
    });

    Promise.all(fetchPromises)
      .then((results) => {
        const previewMap: Record<string, Book[]> = {};
        results.forEach((res) => {
          previewMap[res.id] = res.books;
        });
        setCategoryPreviews(previewMap);
        setLoadingPreviews(false);
      })
      .catch((err) => {
        console.error("Failed to load category previews:", err);
        setLoadingPreviews(false);
      });
  }, []);

  const handleClearSearch = () => {
    setSearchQuery("");
    setHasSearched(false);
    setBooks([]);
    setTotalResults(0);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const readableText = `Results for "${searchQuery}" (${searchType === "all" ? "All Fields" : searchType})`;
    handleSearch(searchQuery, searchType, 1, readableText);
  };

  const handleSearch = (
    query: string,
    type: "all" | "title" | "author" | "subject",
    page: number,
    headingText: string
  ) => {
    if (!query) return;
    setLoading(true);
    setError(null);
    setCurrentPage(page);
    setHasSearched(true);

    // Build the Open Library API search parameters
    const url = new URL("https://openlibrary.org/search.json");
    if (type === "all") {
      url.searchParams.append("q", query);
    } else {
      url.searchParams.append(type, query);
    }
    url.searchParams.append("page", String(page));
    url.searchParams.append("limit", "12");

    // CRITICAL speed optimization: limit response dataset properties using Open Library field queries
    url.searchParams.append(
      "fields",
      "key,title,author_name,first_publish_year,cover_edition_key,cover_i,subject,author_key,isbn,edition_count"
    );

    fetch(url.toString())
      .then((res) => {
        if (!res.ok) throw new Error("Faulty response from Open Library. Please try again shortly.");
        return res.json();
      })
      .then((data) => {
        if (data.docs) {
          setBooks(data.docs);
          setTotalResults(data.numFound || 0);
          setDisplayedQuery(headingText);
        } else {
          setBooks([]);
          setTotalResults(0);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to contact the search indexes. Please verify your internet connection.");
        setLoading(false);
      });
  };

  // Genre fast categorization trigger
  const handleGenreClick = (genreId: string, genreName: string) => {
    setSearchQuery(genreName);
    setSearchType("subject");
    handleSearch(genreId, "subject", 1, `Genre: "${genreName}"`);
  };

  // Trigger library scanning search filter
  const handleLibrarySearch = (query: string, libraryName: string) => {
    setSearchQuery("");
    setSearchType("all");
    setActiveTab("search");
    handleSearch(query, "all", 1, `Sourced from "${libraryName}"`);
  };

  // Click on author's written works to find books
  const handleAuthorWorkSearch = (workTitle: string) => {
    setSearchQuery(workTitle);
    setSearchType("title");
    setActiveTab("search");
    handleSearch(workTitle, "title", 1, `Results searching for: "${workTitle}"`);
  };

  // Click from Shelves back to search Book Card profiles
  const handleSelectBookByKey = (bookKey: string) => {
    // Attempt searching cached list first
    const match = books.find((b) => b.key === bookKey);
    if (match) {
      setSelectedBook(match);
      return;
    }

    // Otherwise, parse work record and trigger search
    setLoading(true);
    fetch(`https://openlibrary.org${bookKey}.json`)
      .then((res) => res.json())
      .then((data) => {
        // Map open library work model back to App interface representation
        const tempBook: Book = {
          key: bookKey,
          title: data.title,
          first_publish_year: data.first_publish_date ? parseInt(data.first_publish_date) : undefined,
          cover_i: data.covers && data.covers.length > 0 ? data.covers[0] : undefined,
          subject: data.subjects || [],
        };
        setSelectedBook(tempBook);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  // Add/Toggle Books to Shelves
  const handleToggleShelf = (book: Book, shelf: ShelfType) => {
    setShelfBooks((prev) => {
      const existingIdx = prev.findIndex((item) => item.bookKey === book.key);
      const author = book.author_name && book.author_name.length > 0 ? book.author_name[0] : "Unknown Author";

      if (existingIdx > -1) {
        // Just update existing shelf classification
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          shelf,
          addedAt: new Date().toISOString(),
        };
        return updated;
      } else {
        // Add completely new item
        const newItem: ShelfBook = {
          bookKey: book.key,
          title: book.title,
          authorName: author,
          coverId: book.cover_i,
          shelf,
          addedAt: new Date().toISOString(),
        };
        return [...prev, newItem];
      }
    });
  };

  // Remove Books from Shelves
  const handleRemoveFromShelf = (bookKey: string) => {
    setShelfBooks((prev) => prev.filter((item) => item.bookKey !== bookKey));
  };

  // Update Rating reviews and diary logs
  const handleUpdateNotesAndRating = (bookKey: string, rating: number, notes: string) => {
    setShelfBooks((prev) =>
      prev.map((item) =>
        item.bookKey === bookKey
          ? { ...item, userRating: rating, userNotes: notes }
          : item
      )
    );
  };

  // Page index helper calculations
  const totalPages = Math.ceil(totalResults / 12);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      const q = searchQuery.trim() || (displayedQuery.includes("Genre") ? searchQuery : "library");
      handleSearch(q, searchType, currentPage + 1, displayedQuery);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      const q = searchQuery.trim() || (displayedQuery.includes("Genre") ? searchQuery : "library");
      handleSearch(q, searchType, currentPage - 1, displayedQuery);
    }
  };

  return (
    <div className="min-h-screen bg-white text-stone-900 font-sans selection:bg-[#bf1e2e]/15 selection:text-[#bf1e2e] flex flex-col justify-between">
      {/* Elegant, high-fidelity topmost Crimson Banner as seen in the custom branding */}
      <div className="w-full bg-[#bf1e2e] border-b-4 border-red-900 text-white py-3 px-6 select-none relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-r from-red-800/20 to-black/20 pointer-events-none" />
        <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center space-x-2">
            <span className="font-serif font-extrabold text-lg tracking-wide lowercase italic text-[#fef1ec]">susan orlean</span>
            <span className="text-red-100 text-xs tracking-wide hidden sm:inline-block font-serif italic">builds strong bodies 12 ways.</span>
          </div>
          <div className="text-[10px] font-mono tracking-widest text-red-200 uppercase font-bold">
            The Library Book • Custom Editorial Curation
          </div>
        </div>
      </div>

      {/* Centered Classic Editorial Header & Nav */}
      <header className="bg-white border-b border-[#e5e0d8] py-8 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 flex flex-col items-center">
          {/* Main Title branding */}
          <div className="text-center mb-6 cursor-pointer group" onClick={() => { setActiveTab("search"); handleClearSearch(); }}>
            <h1 className="font-serif font-bold text-3xl md:text-4.25xl tracking-tight text-stone-900 leading-tight">
              Susan Orlean
            </h1>
            <p className="font-sans text-[10px] text-[#bf1e2e] font-semibold tracking-widest uppercase mt-1">
              Author, Biographer & Literary Archive Portal
            </p>
          </div>

          {/* Centered navigation items styled purely as the image */}
          <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 mt-2 border-t border-stone-100 pt-4 w-full text-xs font-sans uppercase tracking-[0.2em] font-bold text-stone-600">
            <button
              id="nav-tab-search"
              onClick={() => {
                setActiveTab("search");
                handleClearSearch();
              }}
              className={`hover:text-[#bf1e2e] transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === "search"
                  ? "border-[#bf1e2e] text-[#bf1e2e]"
                  : "border-transparent"
              }`}
            >
              HOME
            </button>

            <button
              id="nav-tab-libraries"
              onClick={() => setActiveTab("libraries")}
              className={`hover:text-[#bf1e2e] transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === "libraries"
                  ? "border-[#bf1e2e] text-[#bf1e2e]"
                  : "border-transparent"
              }`}
            >
              GLOBAL LIBRARIES
            </button>

            <button
              id="nav-tab-shelves"
              onClick={() => setActiveTab("shelves")}
              className={`hover:text-[#bf1e2e] transition-colors cursor-pointer relative py-1 border-b-2 ${
                activeTab === "shelves"
                  ? "border-[#bf1e2e] text-[#bf1e2e]"
                  : "border-transparent"
              }`}
            >
              <span>MY SHELVES</span>
              {shelfBooks.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.2 bg-[#bf1e2e] text-white font-mono text-[9px] rounded-full">
                  {shelfBooks.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main viewport sections */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex-1 w-full relative">
        {activeTab === "search" && (
          <div className="space-y-12 animate-fade-in">
            {hasSearched ? (
              /* Live Search Results feed */
              <div id="results-feed" className="space-y-6 max-w-6xl mx-auto">
                <div className="flex items-center justify-between pb-2">
                  <button
                    id="back-to-categories-btn"
                    onClick={handleClearSearch}
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#bf1e2e] hover:text-stone-900 cursor-pointer bg-stone-50 hover:bg-stone-100 border border-stone-200 px-3.5 py-2 rounded transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back to Curated Homage</span>
                  </button>
                </div>

                <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-2">
                  <div>
                    <h3 className="font-serif font-semibold text-lg text-stone-900 capitalize">
                      {displayedQuery}
                    </h3>
                    {totalResults > 0 && (
                      <span className="text-[11px] text-stone-400 font-mono block mt-0.5">
                        Approximately {totalResults.toLocaleString()} volumes found in active catalog
                      </span>
                    )}
                  </div>

                  {/* Pagination triggers row */}
                  {totalPages > 1 && (
                    <div className="flex items-center space-x-2 text-xs font-mono">
                      <button
                        id="prev-page-btn"
                        onClick={handlePrevPage}
                        disabled={currentPage === 1 || loading}
                        className="p-1.5 rounded border border-stone-200 bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-stone-500 select-none">
                        Page <span className="font-semibold text-stone-800">{currentPage}</span> of {totalPages}
                      </span>
                      <button
                        id="next-page-btn"
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages || loading}
                        className="p-1.5 rounded border border-stone-200 bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Status Loader or error banners */}
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-3 font-mono">
                    <RefreshCw className="w-8 h-8 text-[#bf1e2e] animate-spin" />
                    <span className="text-xs text-stone-400">Loading catalog records...</span>
                  </div>
                ) : error ? (
                  <div className="text-center py-12 border border-rose-200 bg-rose-50/50 p-6 text-rose-700">
                    <p className="text-sm font-semibold">{error}</p>
                  </div>
                ) : books.length === 0 ? (
                  <div className="text-center py-16 bg-stone-50 border border-stone-200">
                    <HelpCircle className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                    <p className="text-sm font-medium text-stone-600">No matching titles cataloged</p>
                    <p className="text-xs text-stone-400 mt-1">Please try modifying keywords or select a popular category.</p>
                  </div>
                ) : (
                  /* Dynamic card list grid */
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {books.map((book) => (
                      <BookCard
                        key={book.key}
                        book={book}
                        onSelect={(b) => setSelectedBook(b)}
                        onSelectAuthor={(ak) => setSelectedAuthorKey(ak)}
                        shelfBooks={shelfBooks}
                        onToggleShelf={handleToggleShelf}
                        onRemoveFromShelf={handleRemoveFromShelf}
                      />
                    ))}
                  </div>
                )}

                {/* Bottom Pagination spacer */}
                {totalPages > 1 && !loading && (
                  <div className="flex items-center justify-center pt-8 border-t border-stone-200/50">
                    <div className="flex items-center space-x-4 text-xs font-mono">
                      <button
                        id="bottom-prev-btn"
                        onClick={handlePrevPage}
                        disabled={currentPage === 1}
                        className="px-3.5 py-2.5 border border-stone-200 bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-40 cursor-pointer flex items-center space-x-1"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>
                      <span className="text-stone-500 font-medium">
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        id="bottom-next-btn"
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className="px-3.5 py-2.5 border border-stone-200 bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-40 cursor-pointer flex items-center space-x-1"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Editorial Homepage Layout replicating Susan Orlean's uploaded page layout */
              <div id="editorial-home" className="max-w-4xl mx-auto space-y-16 py-4">
                {/* Two-Column book introduction exactly as shown in the image */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 items-start">
                  
                  {/* Left Column - Book Introduction & Description */}
                  <div className="md:col-span-2 space-y-6 text-stone-800 leading-relaxed font-serif text-[15px] text-justify md:text-left">
                    <div className="border-b border-stone-200 pb-3">
                      <h2 className="font-serif font-bold text-3xl text-stone-900 tracking-tight">
                        The Library Book
                      </h2>
                      <p className="text-xs font-sans text-stone-400 mt-1 uppercase tracking-wider font-semibold">
                        Featured Curation by Susan Orlean
                      </p>
                    </div>

                    <p>
                      I grew up in libraries, or so it seems. My mother and I would take regular trips to the branch library near my house at least twice a week, and those trips were enchanted. The very air in the library seemed charged with possibility and imagination, books seem to have their own almost human vitality. But over time, I had become more of a book buyer than a book borrower, and I had begun to forget how magical libraries are. I never stopped loving libraries, but they receded in my mind, and seemed like a piece of my past.
                    </p>

                    <p>
                      And then I started taking my own son to the library, and I was reminded instantly and vividly of how much libraries had meant to me, how formative they were to my love of reading and writing, and how much they mean to us as a culture. The next thing I knew, I was investigating the largest library fire in the history of the United States. The life and times and near-death experience of the Los Angeles Public Library was a story that felt urgent to tell, and gave me a chance to pay tribute to these marvelous places that have been such an essential part of my life.
                    </p>

                    <div className="pt-6 border-t border-stone-100">
                      <h3 className="font-serif font-bold text-xl text-stone-900 tracking-tight mb-3">
                        About the Book
                      </h3>
                      <p className="mb-4 text-justify md:text-left">
                        Susan Orlean re-opens the unsolved mystery of the most catastrophic library fire in American history, and delivers a dazzling homage to a beloved institution — our libraries. On the morning of April 29, 1986, a fire alarm sounded in the Los Angeles Public Library. Raging through the stacks, the fire reached 2000 degrees and burned for more than seven hours. It was the largest library fire in the history of the United States: it destroyed four hundred thousand books and damaged seven hundred thousand more, and shut the library down for seven years. The mystery remains: did someone purposefully set fire to the library — and if so, who?
                      </p>
                      <p className="text-justify md:text-left">
                        Weaving her life-long love of books and reading with the fascinating history of libraries and the sometimes-eccentric characters who run them, award-winning journalist and New York Times bestselling author Susan Orlean presents a mesmerizing and uniquely compelling story. With her signature wit, insight, compassion and talent for deep research, she investigates the LAPL fire and the story of libraries, and she showcases the larger, crucial role that libraries play in our lives, and reveals how these buildings provide much more than just books and are needed now more than ever.
                      </p>
                    </div>
                  </div>

                  {/* Right Column - Premium Book Cover rendering + Actions */}
                  <div className="flex flex-col items-center sm:items-start pl-0 md:pl-4">
                    {/* Exquisite tactile CSS Crimson customized Book Cover representation */}
                    <div 
                      onClick={() => setSelectedBook(THE_LIBRARY_BOOK_DATA as Book)} 
                      className="cursor-pointer group relative w-48 aspect-[2/3] bg-[#a6262c] rounded-r shadow-2xl hover:shadow-red-950/35 border-y border-r-[4px] border-red-950 p-4 flex flex-col justify-between text-center transition-all duration-300 hover:scale-[1.03] border-l-[8px] border-l-black/35 select-none"
                    >
                      {/* Inner gold boundary border */}
                      <div className="absolute inset-2 border border-[#dcb36c]/50 pointer-events-none" />
                      
                      <div className="flex flex-col items-center z-10">
                        <span className="text-[9px] font-sans font-bold tracking-[0.25em] text-[#eed092] uppercase">The</span>
                        <h4 className="font-serif font-black text-lg text-[#feddb3] tracking-normal leading-tight mt-0.5 mb-1 uppercase drop-shadow">
                          Library
                        </h4>
                        <h4 className="font-serif font-black text-lg text-[#feddb3] tracking-normal leading-tight uppercase drop-shadow">
                          Book
                        </h4>
                        
                        <div className="w-10 h-[1px] bg-[#eed092]/30 my-3" />
                        
                        <span className="text-sm text-[#feddb3] opacity-90 drop-shadow">🔥</span>
                      </div>

                      <div className="flex flex-col items-center z-10 pb-1">
                        <h5 className="font-serif font-extrabold text-[10px] tracking-widest text-[#feddb3] uppercase leading-none">
                          Susan Orlean
                        </h5>
                        <p className="font-sans text-[7px] tracking-wider text-[#eed092] opacity-80 mt-1 uppercase">
                          author of the orchid thief
                        </p>
                      </div>

                      {/* Cover Sheen paper overlay look */}
                      <div className="absolute inset-0 bg-linear-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
                    </div>

                    {/* Quick Profile actions */}
                    <button
                      onClick={() => setSelectedBook(THE_LIBRARY_BOOK_DATA as Book)}
                      className="mt-4 w-full max-w-[192px] bg-[#bf1e2e] hover:bg-neutral-900 text-white font-sans text-[10px] uppercase tracking-widest font-bold py-2 px-3 rounded transition-all cursor-pointer shadow-2xs text-center"
                    >
                      Read Abstract Details
                    </button>

                    {/* Ordering links styled cleanly as the image */}
                    <div className="mt-6 w-full max-w-[192px] text-center sm:text-left border-t border-stone-100 pt-4 font-sans space-y-2.5 text-xs">
                      <span className="font-mono text-[9px] text-stone-400 font-bold uppercase tracking-widest block mb-1">Buy Outlets</span>
                      <a href="https://www.barnesandnoble.com/w/the-library-book-susan-orlean/1127986950" target="_blank" rel="noopener noreferrer" className="block text-[#bf1e2e] hover:text-stone-900 transition-colors font-medium">
                        Order from BN.com
                      </a>
                      <a href="https://www.indiebound.org" target="_blank" rel="noopener noreferrer" className="block text-[#bf1e2e] hover:text-stone-900 transition-colors font-medium">
                        Order from IndieBound
                      </a>
                      <a href="https://www.amazon.com/dp/1476740186" target="_blank" rel="noopener noreferrer" className="block text-[#bf1e2e] hover:text-stone-900 transition-colors font-medium">
                        Order from Amazon
                      </a>
                      <button 
                        onClick={() => { setSearchQuery("Susan Orlean"); setSearchType("author"); handleSearch("Susan Orlean", "author", 1, 'Written by "Susan Orlean"'); }}
                        className="block w-full text-center sm:text-left text-[#bf1e2e] hover:text-stone-900 font-bold transition-colors cursor-pointer text-xs"
                      >
                        More of my books...
                      </button>
                    </div>
                  </div>
                </div>

                {/* Centered Premium Bibliographical Lookup bar */}
                <div id="search-corpus-panel" className="border-t border-b border-stone-200 py-10 my-6 bg-stone-50/50 px-4 rounded">
                  <div className="max-w-2xl mx-auto text-center space-y-4">
                    <span className="font-mono text-[10px] tracking-widest text-[#bf1e2e] uppercase font-bold">Catalog Portal</span>
                    <h3 className="font-serif font-bold text-2.25xl text-stone-900">
                      Search Millions of Ancient & Modern Volumes
                    </h3>
                    <p className="text-xs text-stone-500 font-serif italic max-w-lg mx-auto leading-relaxed">
                      Search the Open Library repository. Check historical archives, match titles, look up specific authors, and add entries to your personalized shelves.
                    </p>

                    <form onSubmit={handleSearchSubmit} className="pt-2 flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
                      <input
                        id="books-search-input"
                        type="text"
                        className="flex-1 bg-white border border-[#e5e0d8] focus:border-[#bf1e2e] py-3 px-4 text-xs font-semibold focus:outline-hidden transition-all text-stone-800 font-sans"
                        placeholder="Search books, authors, reference categories..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <select
                        id="search-type-select"
                        value={searchType}
                        onChange={(e) => setSearchType(e.target.value as any)}
                        className="bg-white border border-[#e5e0d8] py-3 px-3 text-xs font-bold text-stone-700 focus:outline-hidden cursor-pointer"
                      >
                        <option value="all">All Fields</option>
                        <option value="title">By Title</option>
                        <option value="author">By Author</option>
                        <option value="subject">By Subject</option>
                      </select>
                      <button
                        id="trigger-search-btn"
                        type="submit"
                        className="bg-[#bf1e2e] hover:bg-neutral-900 text-white font-bold text-xs tracking-widest uppercase px-6 py-3 transition-colors cursor-pointer"
                      >
                        Search
                      </button>
                    </form>
                  </div>
                </div>

                {/* "What People Are Saying" extensive Press Quotes collection */}
                <div id="testimonial-section" className="space-y-8 pt-4">
                  <div className="text-center">
                    <h3 className="font-serif font-bold text-2xl text-stone-900 mb-1">
                      What People Are Saying About The Library Book
                    </h3>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-[#bf1e2e] font-bold">
                      Critical Praise & Literary Reviews
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
                    <div className="space-y-2 leading-relaxed font-serif text-[14px] text-stone-700 bg-[#fffdfa] p-6 border border-stone-200/80 shadow-3xs rounded-sm">
                      <p className="italic">
                        "Moving . . . A constant pleasure to read . . . Everybody who loves books should check out The Library Book . . . Orlean, a longtime New Yorker writer, has been captivating us with human stories for decades, and her latest book is a wide-ranging, deeply personal, and terrifically engaging investigation of humanity's bulwark against oblivion: the library."
                      </p>
                      <p className="font-sans text-xs font-bold text-stone-900 pt-2 text-right">
                        —Ron Charles, The Washington Post
                      </p>
                    </div>

                    <div className="space-y-2 leading-relaxed font-serif text-[14px] text-stone-700 bg-[#fffdfa] p-6 border border-stone-200/80 shadow-3xs rounded-sm">
                      <p className="italic">
                        "A sheer delight . . . Orlean has created a book as rich in insight and as varied as the treasures contained on the shelves in any local library."
                      </p>
                      <p className="font-sans text-xs font-bold text-stone-900 pt-2 text-right">
                        —Chris Woodyard, USA Today
                      </p>
                    </div>

                    <div className="space-y-2 leading-relaxed font-serif text-[14px] text-stone-700 bg-[#fffdfa] p-6 border border-stone-200/80 shadow-3xs rounded-sm">
                      <p className="italic">
                        "Exquisitely written, consistently entertaining . . . A loving tribute not just to a place or an institution but to an idea . . . What makes The Library Book so enjoyable is the sense of discovery that propels it, the buoyancy when Orlean is surprised or moved by what she finds."
                      </p>
                      <p className="font-sans text-xs font-bold text-stone-900 pt-2 text-right">
                        —Jennifer Szalai, The New York Times
                      </p>
                    </div>

                    <div className="space-y-2 leading-relaxed font-serif text-[14px] text-stone-700 bg-[#fffdfa] p-6 border border-stone-200/80 shadow-3xs rounded-sm">
                      <p className="italic">
                        "Captivating . . . A delightful love letter to public libraries . . . In telling the story of this one library, Orlean reminds readers of the spirit of them all, their mission to welcome and equalize and inform, the wonderful depths and potential that they—and maybe all of us, as well—contain."
                      </p>
                      <p className="font-sans text-xs font-bold text-stone-900 pt-2 text-right">
                        —Rebekah Denn, Christian Science Monitor
                      </p>
                    </div>
                  </div>
                </div>

                {/* Featured Subjects Previews */}
                <div id="curated-categories-section" className="space-y-8 pt-8 border-t border-stone-200">
                  <div className="border-b border-stone-200 pb-3">
                    <h3 className="font-serif font-bold text-2xl text-stone-900">
                      Explore Feature Previews By Category
                    </h3>
                    <p className="text-[10px] text-stone-400 font-mono uppercase tracking-widest mt-1">
                      Direct bibliographic access to themed libraries
                    </p>
                  </div>

                  {loadingPreviews ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-3 font-mono">
                      <RefreshCw className="w-8 h-8 text-[#bf1e2e] animate-spin" />
                      <span className="text-xs text-stone-400 font-semibold mb-2">Populating sample category cards...</span>
                    </div>
                  ) : (
                    <div className="space-y-12">
                      {HOMEPAGE_CATEGORIES.map((category) => {
                        const categoryBooksList = categoryPreviews[category.id] || [];
                        return (
                          <div id={`category-section-${category.id}`} key={category.id} className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-stone-200/55 pb-1">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                <div className="flex items-center space-x-1.5">
                                  <span className="text-[#bf1e2e] text-sm" role="img" aria-label={category.name}>
                                    {category.icon}
                                  </span>
                                  <h4 className="font-serif font-bold text-md text-stone-900">
                                    {category.name}
                                  </h4>
                                </div>
                                <span className="hidden sm:inline text-stone-300">•</span>
                                <p className="text-stone-500 text-xs font-sans italic">
                                  {category.description}
                                </p>
                              </div>
                              <button
                                id={`view-all-${category.id}`}
                                onClick={() => handleGenreClick(category.id, category.name)}
                                className="text-[10px] font-mono text-[#bf1e2e] hover:text-stone-900 uppercase tracking-widest font-bold mt-1 sm:mt-0 inline-flex items-center space-x-1 cursor-pointer transition-colors"
                              >
                                <span>View All {category.name}</span>
                                <span className="text-[10px]">→</span>
                              </button>
                            </div>

                            {categoryBooksList.length === 0 ? (
                              <div className="py-8 text-center text-xs text-stone-400 bg-stone-50/55 rounded border border-stone-100 font-mono">
                                No preloaded catalog entries. Check internet access.
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                                {categoryBooksList.map((book) => (
                                  <BookCard
                                    key={`preview-${category.id}-${book.key}`}
                                    book={book}
                                    onSelect={(b) => setSelectedBook(b)}
                                    onSelectAuthor={(ak) => setSelectedAuthorKey(ak)}
                                    shelfBooks={shelfBooks}
                                    onToggleShelf={handleToggleShelf}
                                    onRemoveFromShelf={handleRemoveFromShelf}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Global Libraries Partners Explorer */}
        {activeTab === "libraries" && (
          <div className="animate-fade-in">
            <LibrariesExplorer onSearchLibraryBooks={handleLibrarySearch} />
          </div>
        )}

        {/* Tab 3: Local reading shelves state list */}
        {activeTab === "shelves" && (
          <div className="animate-fade-in">
            <ReadingStack
              shelfBooks={shelfBooks}
              onSelectBookByKey={handleSelectBookByKey}
              onRemoveFromShelf={handleRemoveFromShelf}
              onUpdateNotesAndRating={handleUpdateNotesAndRating}
            />
          </div>
        )}
      </main>

      {/* Book Detail modal screen overlay */}
      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onSelectAuthor={(ak) => setSelectedAuthorKey(ak)}
        shelfBooks={shelfBooks}
        onToggleShelf={handleToggleShelf}
        onRemoveFromShelf={handleRemoveFromShelf}
        onUpdateNotesAndRating={handleUpdateNotesAndRating}
      />

      {/* Author detailed archives portfolio modal screen overlay */}
      <AuthorProfileModal
        authorKey={selectedAuthorKey}
        onClose={() => setSelectedAuthorKey(null)}
        onWorkClick={handleAuthorWorkSearch}
      />

      {/* Footer copyright */}
      <footer className="border-t border-[#e5e0d8] py-8 mt-12 bg-[#FAF8F2] text-xs text-stone-400 font-mono">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
            <LibraryIcon className="w-4 h-4 text-[#c49a45]" />
            <span>Standard Public Domain Scans Catalogue • Powered by Open Library API</span>
          </div>
          <div>
            <span>No credentials required • Sandbox preview active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
