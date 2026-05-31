/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { MapPin, Calendar, Landmark, BookOpen, ChevronRight, BarChart3, Search, Globe, Award } from "lucide-react";
import { Library } from "../types";
import { GLOBAL_LIBRARIES } from "../data/libraries";

interface LibrariesExplorerProps {
  onSearchLibraryBooks: (searchQuery: string, libraryName: string) => void;
}

export default function LibrariesExplorer({ onSearchLibraryBooks }: LibrariesExplorerProps) {
  const [selectedLib, setSelectedLib] = useState<Library>(GLOBAL_LIBRARIES[0]);

  return (
    <div id="libraries-explorer-section" className="bg-[#FAF9F6] border border-[#e5e0d8] rounded-2xl p-6 md:p-8 shadow-sm">
      <div className="max-w-2xl mb-8">
        <div className="flex items-center space-x-2 text-stone-400 font-mono text-[10px] uppercase tracking-wider font-semibold">
          <Landmark className="w-3.5 h-3.5 text-[#c49a45]" />
          <span>Global Library Partnership Ecosystem</span>
        </div>
        <h2 className="font-serif font-semibold text-2xl md:text-3xl text-[#1e1c15] mt-1.5">
          Libraries Around the World
        </h2>
        <p className="mt-2 text-stone-500 text-sm leading-relaxed">
          Open Library is powered by a collaborative alliance of international physical institutions, national archives, and scanning centers. Explore these historic custodians of human knowledge and tap into their digital collections directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Navigation Stack Selector */}
        <div className="lg:col-span-5 space-y-2.5">
          {GLOBAL_LIBRARIES.map((lib) => {
            const isSelected = selectedLib.id === lib.id;
            return (
              <motion.button
                id={`lib-select-${lib.id}`}
                key={lib.id}
                onClick={() => setSelectedLib(lib)}
                className={`w-full text-left p-4 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#1e1c15] border-[#1e1c15] shadow-sm text-white"
                    : "bg-white border-[#e5e0d8] hover:border-[#c49a45] text-[#1e1c15]"
                }`}
                whileHover={{ y: -1 }}
                transition={{ duration: 0.15 }}
              >
                <div className="flex-1 min-w-0 pr-3">
                  <span className="block font-serif font-semibold text-sm truncate">
                    {lib.name}
                  </span>
                  <span
                    className={`block font-mono text-[10px] transition-colors mt-0.5 ${
                      isSelected ? "text-[#c49a45]" : "text-stone-400"
                    }`}
                  >
                    {lib.location}, {lib.country}
                  </span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isSelected ? "text-[#c49a45] translate-x-0.5" : "text-stone-300"
                  }`}
                />
              </motion.button>
            );
          })}
        </div>

        {/* Right Side: Detailed Profile Sheet */}
        <motion.div
          id={`lib-detail-panel-${selectedLib.id}`}
          key={selectedLib.id}
          className="lg:col-span-7 bg-white border border-[#e5e0d8] rounded-2xl p-6 flex flex-col justify-between self-stretch shadow-2xs"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div>
            <div className="flex items-start justify-between border-b border-stone-100 pb-4 mb-4.5">
              <div>
                <span className="bg-stone-50 border border-stone-200 text-stone-500 font-mono text-[9px] px-2 py-0.5 rounded-sm uppercase font-semibold">
                  Sponsor Repository
                </span>
                <h3 className="font-serif font-semibold text-lg md:text-xl text-[#1e1c15] mt-1.5">
                  {selectedLib.name}
                </h3>
                <div className="flex items-center text-xs text-stone-500 font-sans mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#c49a45] mr-1" />
                  <span>{selectedLib.location}, {selectedLib.country}</span>
                </div>
              </div>

              {/* Geographic mini coordinate widget */}
              <div className="text-right hidden sm:block">
                <span className="block font-mono text-[9px] text-stone-400 font-semibold uppercase">Map Position</span>
                <span className="block font-mono text-[10px] text-stone-600 font-medium">
                  {selectedLib.lat.toFixed(4)}° N, {selectedLib.lng.toFixed(4)}° W
                </span>
              </div>
            </div>

            {/* Core facts rows */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5 text-sm">
              <div className="bg-stone-50/70 border border-stone-100 rounded-xl p-3.5">
                <span className="flex items-center text-[10px] text-stone-400 font-mono uppercase font-semibold mb-1">
                  <Calendar className="w-3.5 h-3.5 text-[#c49a45] mr-1.5" />
                  Established
                </span>
                <span className="font-serif font-semibold text-[#1e1c15] text-sm">
                  {selectedLib.established} AD
                </span>
              </div>

              <div className="bg-stone-50/70 border border-stone-100 rounded-xl p-3.5">
                <span className="flex items-center text-[10px] text-stone-300 font-mono uppercase font-semibold mb-1">
                  <BarChart3 className="w-3.5 h-3.5 text-[#c49a45] mr-1.5" />
                  Internet Archive Power
                </span>
                <span className="font-semibold text-stone-700 text-xs">
                  {selectedLib.stats.booksCount}
                </span>
              </div>
            </div>

            {/* Core narratives */}
            <div className="space-y-4">
              <div>
                <span className="block font-mono text-[9px] text-stone-400 font-semibold uppercase mb-1">Special Collection Area</span>
                <p className="text-[#1e1c15] font-sans text-xs italic bg-amber-50/40 p-3 rounded-lg border border-[#e5e0d8]/50">
                  "{selectedLib.highlight}"
                </p>
              </div>

              <div>
                <span className="block font-mono text-[9px] text-stone-400 font-semibold uppercase mb-1">Institutional Profile</span>
                <p className="text-stone-600 text-xs leading-relaxed text-justify">
                  {selectedLib.description}
                </p>
              </div>
            </div>
          </div>

          {/* Trigger active sponsor scanning search */}
          <div className="mt-8 pt-5 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <span className="block font-mono text-[9px] text-stone-400 uppercase">Interactive Service integration</span>
              <span className="text-xs text-stone-500">Query digitizations sponsored by this library</span>
            </div>

            <button
              id={`query-lib-books-${selectedLib.id}`}
              onClick={() => onSearchLibraryBooks(selectedLib.searchQuery, selectedLib.name)}
              className="bg-[#1e1c15] hover:bg-stone-800 text-[#FAF9F6] font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center space-x-2 shadow-xs transition-colors cursor-pointer w-full sm:w-auto justify-center"
            >
              <Search className="w-4 h-4 text-[#c49a45]" />
              <span>Explore Scanned Catalog</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
