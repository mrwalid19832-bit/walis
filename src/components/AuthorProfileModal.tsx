/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Calendar, BookOpen, Loader2, Award, ArrowUpRight, Smile, Globe } from "lucide-react";
import { Author, Book } from "../types";

interface AuthorProfileModalProps {
  authorKey: string | null;
  onClose: () => void;
  onWorkClick: (workTitle: string) => void;
}

interface AuthorWorksItem {
  key: string;
  title: string;
  covers?: number[];
  first_publish_year?: number;
  subjects?: string[];
}

export default function AuthorProfileModal({
  authorKey,
  onClose,
  onWorkClick,
}: AuthorProfileModalProps) {
  const [author, setAuthor] = useState<Author | null>(null);
  const [works, setWorks] = useState<AuthorWorksItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [worksLoading, setWorksLoading] = useState(false);

  // Parse actual numerical part from key if it looks like "/authors/OL123A"
  const getCleanKey = (k: string) => {
    return k.replace("/authors/", "");
  };

  useEffect(() => {
    if (!authorKey) {
      setAuthor(null);
      setWorks([]);
      return;
    }

    setLoading(true);
    setWorksLoading(true);
    setAuthor(null);
    setWorks([]);

    const cleanKey = getCleanKey(authorKey);
    const controller = new AbortController();

    // 1. Fetch Author bio details
    fetch(`https://openlibrary.org/authors/${cleanKey}.json`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Could not find author profile details");
        return res.json();
      })
      .then((data) => {
        setAuthor({
          key: authorKey,
          name: data.name,
          birth_date: data.birth_date,
          death_date: data.death_date,
          bio: data.bio,
          photos: data.photos,
        });
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error(err);
          setLoading(false);
        }
      });

    // 2. Fetch Author principal works
    fetch(`https://openlibrary.org/authors/${cleanKey}/works.json?limit=15`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Could not retrieve author works");
        return res.json();
      })
      .then((data) => {
        if (data && data.entries) {
          setWorks(data.entries);
        }
        setWorksLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error(err);
          setWorksLoading(false);
        }
      });

    return () => controller.abort();
  }, [authorKey]);

  if (!authorKey) return null;

  // Process bio values (can be nested in standard Open Library type system)
  const getBioText = () => {
    if (!author?.bio) return "No official biographical archives have been cataloged for this author on Open Library yet.";
    if (typeof author.bio === "string") return author.bio;
    return author.bio.value;
  };

  const photoId = author?.photos && author.photos.length > 0 ? author.photos[0] : null;
  const photoUrl = photoId ? `https://covers.openlibrary.org/a/id/${photoId}-L.jpg` : null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto font-sans flex items-center justify-center p-4">
        {/* Backdrop shading */}
        <motion.div
          id="author-modal-backdrop"
          className="fixed inset-0 bg-[#1e1c15]/60 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal content plate */}
        <motion.div
          id="author-modal-content"
          className="relative bg-[#fcfcfa] border border-[#e5e0d8] rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]"
          initial={{ opacity: 0, scale: 0.95, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 24 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
        >
          {/* Top Absolute Close button */}
          <button
            id="close-author-modal"
            onClick={onClose}
            className="absolute top-4 right-4 z-40 bg-stone-100 hover:bg-[#FAF9F6] text-[#1e1c15] p-2 rounded-full border border-stone-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {loading ? (
            <div className="h-96 w-full flex flex-col items-center justify-center text-[#1e1c15] space-y-3 font-mono">
              <Loader2 className="w-8 h-8 animate-spin text-[#c49a45]" />
              <span className="text-xs">Assembling author archive portfolio...</span>
            </div>
          ) : (
            <div className="overflow-y-auto max-h-[92vh]">
              {/* Profile Jumbotron banner */}
              <div className="p-6 md:p-8 bg-gradient-to-br from-[#FAF8F2] to-[#eeeae0] border-b border-[#e5e0d8] flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {/* Author Avatar Headshot */}
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-[#c49a45] bg-[#FAF9F6] shadow-md shrink-0 flex items-center justify-center relative">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={author?.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Smile className="w-12 h-12 text-stone-300" />
                  )}
                </div>

                {/* Name and Birth Years headings */}
                <div className="text-center sm:text-left flex-1">
                  <div className="flex items-center justify-center sm:justify-start space-x-2 text-stone-400 font-mono text-[10px] uppercase tracking-wider font-semibold">
                    <Award className="w-3.5 h-3.5 text-[#c49a45]" />
                    <span>Open Library Author Portfolio</span>
                  </div>

                  <h2 className="font-serif font-semibold text-2xl md:text-3xl text-[#1e1c15] mt-1.5 balance">
                    {author?.name}
                  </h2>

                  {/* Life dates widget */}
                  <div className="mt-2 text-xs text-stone-500 font-sans flex flex-col sm:flex-row sm:items-center justify-center sm:justify-start gap-2">
                    <div className="flex items-center justify-center sm:justify-start space-x-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {author?.birth_date ? (
                          <>
                            Born {author.birth_date}
                            {author.death_date ? ` — Deceased ${author.death_date}` : " (Active)"}
                          </>
                        ) : (
                          "Historical Life dates missing in public registry"
                        )}
                      </span>
                    </div>

                    <span className="hidden sm:inline text-stone-300">•</span>

                    <a
                      id="open-library-author-link"
                      href={`https://openlibrary.org/authors/${getCleanKey(authorKey)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center space-x-1 font-mono text-[9px] text-[#c49a45] hover:text-stone-800 transition-colors uppercase tracking-widest font-semibold"
                    >
                      <Globe className="w-2.5 h-2.5" />
                      <span>Open Library Profile</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Bio & bibliography sections */}
              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <h3 className="font-mono text-[10px] tracking-wider text-stone-400 font-bold uppercase mb-2">
                    Biography Summary
                  </h3>
                  <div className="text-sm font-sans text-stone-700 leading-relaxed max-h-[160px] overflow-y-auto pr-2 text-justify bg-[#FAF9F6] p-4 rounded-xl border border-stone-100">
                    {getBioText()}
                  </div>
                </div>

                {/* Author's principal written books index */}
                <div>
                  <h3 className="font-mono text-[10px] tracking-wider text-stone-400 font-bold uppercase mb-3 flex items-center justify-between">
                    <span>Principal Works & Bibliography</span>
                    <span className="text-[9px] text-[#c49a45] lower-case bg-[#FAF8F1] border border-[#e5e0d8] px-2 py-0.5 rounded-sm normal-case font-medium">
                      {works.length} titles cataloged
                    </span>
                  </h3>

                  {worksLoading ? (
                    <div className="flex items-center space-x-2 py-6 text-stone-400 text-xs font-mono">
                      <Loader2 className="w-4 h-4 animate-spin text-[#c49a45]" />
                      <span>Retrieving bibliography catalog index...</span>
                    </div>
                  ) : works.length === 0 ? (
                    <div className="py-6 text-center text-xs text-stone-500">
                      No matching works are cataloged under this specific database key.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {works.map((work) => {
                        const coverId = work.covers && work.covers.length > 0 ? work.covers[0] : null;
                        const workCoverUrl = coverId ? `https://covers.openlibrary.org/b/id/${coverId}-S.jpg` : null;

                        return (
                          <div
                            key={work.key}
                            id={`author-work-${work.key.replace(/\//g, "-")}`}
                            onClick={() => {
                              onWorkClick(work.title);
                              onClose();
                            }}
                            className="bg-stone-50 hover:bg-stone-100 border border-stone-200 hover:border-[#c49a45] rounded-xl p-3 flex items-center space-x-3 cursor-pointer transition-all group"
                          >
                            <div className="w-10 h-14 bg-stone-200 rounded-sm border border-stone-300 overflow-hidden flex items-center justify-center shrink-0">
                              {workCoverUrl ? (
                                <img
                                  src={workCoverUrl}
                                  alt={work.title}
                                  className="w-full h-full object-cover pointer-events-none"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <BookOpen className="w-5 h-5 text-stone-400" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-serif text-xs font-semibold text-[#1e1c15] group-hover:text-[#c49a45] transition-colors truncate">
                                {work.title}
                              </h4>
                              {work.first_publish_year && (
                                <span className="text-[10px] text-stone-400 font-mono block mt-0.5">
                                  {work.first_publish_year}
                                </span>
                              )}
                              <span className="text-[9px] text-[#c49a45] font-semibold flex items-center space-x-0.5 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span>Find volume</span>
                                <ArrowUpRight className="w-2.5 h-2.5" />
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
