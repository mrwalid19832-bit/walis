/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Library } from "../types";

export const GLOBAL_LIBRARIES: Library[] = [
  {
    id: "loc",
    name: "Library of Congress",
    location: "Washington, D.C.",
    country: "United States",
    lat: 38.8887,
    lng: -77.0047,
    established: "1800",
    highlight: "The largest catalog of physical & digitized items in human history.",
    description: "The national library of the United States and the oldest federal cultural institution, it serves as the research arm of Congress. Spread across three majestic buildings on Capitol Hill, it stores millions of books, manuscripts, recordings, and historical digital projects.",
    searchQuery: 'publisher:"Library of Congress"',
    stats: {
      booksCount: "173M+ total items (39M+ books)",
      digitizedSince: "1994",
    },
  },
  {
    id: "bl",
    name: "British Library",
    location: "London",
    country: "United Kingdom",
    lat: 51.5300,
    lng: -0.1276,
    established: "1973 (as separate public entity)",
    highlight: "Home to the Magna Carta, Gutenberg Bible, and Leonardo's notebooks.",
    description: "The national library of the United Kingdom and one of the world's greatest libraries. Receives a copy of every book published in the UK and Ireland. Its spectacular St Pancras building houses physical treasures and advanced digital restoration facilities.",
    searchQuery: 'publisher:"British Library"',
    stats: {
      booksCount: "170M+ total items (14M+ books)",
      digitizedSince: "2000",
    },
  },
  {
    id: "bpl",
    name: "Boston Public Library",
    location: "Boston, Massachusetts",
    country: "United States",
    lat: 42.3494,
    lng: -71.0784,
    established: "1848",
    highlight: "First publicly supported free municipal library in the Americas.",
    description: "A pioneer of active lending libraries, the Boston Public Library has collaborated meticulously with the Internet Archive and Open Library to digitize and share over a million public domain books, maps, and historical manuscripts for global access.",
    searchQuery: 'sponsor:"Boston Public Library"',
    stats: {
      booksCount: "24M+ physical items",
      digitizedSince: "2005",
    },
  },
  {
    id: "bnf",
    name: "Bibliothèque Nationale de France",
    location: "Paris",
    country: "France",
    lat: 48.8336,
    lng: 2.3758,
    established: "1368 (by King Charles V)",
    highlight: "Beautiful historical vaults and the extensive 'Gallica' project.",
    description: "The national library of France, rooted in the historic royal library of the Louvre. It has legal deposit power for all printed works in France. Today, its four angular high-rise glass tower designs resemble open books framing a sunken woodland garden.",
    searchQuery: 'publisher:"Bibliothèque nationale"',
    stats: {
      booksCount: "40M+ total items (15M+ books)",
      digitizedSince: "1997",
    },
  },
  {
    id: "ndl",
    name: "National Diet Library",
    location: "Tokyo & Kyoto",
    country: "Japan",
    lat: 35.6792,
    lng: 139.7431,
    established: "1948",
    highlight: "Preserving every printed sheet from East Asia and Japanese history.",
    description: "The sole national library of Japan, modeled in part after the US Library of Congress to support legislative research and public knowledge. It is widely praised for its advanced preservation laboratories and digitized collections of Asian micro-manuscripts.",
    searchQuery: 'subject:"Japan"',
    stats: {
      booksCount: "44M+ physical items",
      digitizedSince: "2002",
    },
  },
  {
    id: "ba",
    name: "Bibliotheca Alexandrina",
    location: "Alexandria",
    country: "Egypt",
    lat: 31.2089,
    lng: 29.9092,
    established: "2002 (Recreation of Ancient Library)",
    highlight: "Commemorating the lost library of the ancient world's wisdom.",
    description: "A striking circular architectural wonder on the shores of the Mediterranean Sea. Built to recapture the spirit of the original Ancient Library of Alexandria (3rd century BC). It houses massive multilingual collections, museums, and a digital archive center.",
    searchQuery: 'subject:"Egypt"',
    stats: {
      booksCount: "8M+ total capacity",
      digitizedSince: "2002",
    },
  },
];
