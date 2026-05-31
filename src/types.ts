/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Book {
  key: string; // e.g. "/works/OL12345W"
  title: string;
  author_name?: string[];
  author_key?: string[];
  first_publish_year?: number;
  cover_i?: number;
  isbn?: string[];
  subject?: string[];
  publisher?: string[];
  language?: string[];
  edition_count?: number;
}

export interface Author {
  key: string; // e.g. "/authors/OL12345A"
  name: string;
  birth_date?: string;
  death_date?: string;
  top_work?: string;
  work_count?: number;
  bio?: string | { type: string; value: string };
  photos?: number[];
}

export type ShelfType = "want" | "reading" | "completed";

export interface ShelfBook {
  bookKey: string;
  title: string;
  authorName: string;
  coverId?: number;
  shelf: ShelfType;
  addedAt: string;
  userRating?: number; // 1 to 5 stars
  userNotes?: string;
}

export interface Library {
  id: string;
  name: string;
  location: string;
  country: string;
  lat: number;
  lng: number;
  established: string;
  highlight: string;
  description: string;
  searchQuery: string;
  stats: {
    booksCount: string;
    digitizedSince: string;
  };
}
