"use client";

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { getFirebaseDb, isFirebaseClientConfigured } from "./client";
import type { WatchlistItem } from "@/types";

export async function fetchWatchlist(uid: string): Promise<WatchlistItem[]> {
  if (!isFirebaseClientConfigured()) return [];
  const snap = await getDocs(collection(getFirebaseDb(), "users", uid, "watchlist"));
  return snap.docs.map((d) => ({
    symbol: d.id,
    addedAt: (d.data().addedAt as string) ?? new Date().toISOString(),
  }));
}

export async function upsertWatchlistSymbol(uid: string, symbol: string) {
  if (!isFirebaseClientConfigured()) return;
  const upper = symbol.toUpperCase();
  await setDoc(
    doc(getFirebaseDb(), "users", uid, "watchlist", upper),
    { symbol: upper, addedAt: new Date().toISOString() },
    { merge: true },
  );
}

export async function removeWatchlistSymbol(uid: string, symbol: string) {
  if (!isFirebaseClientConfigured()) return;
  await deleteDoc(
    doc(getFirebaseDb(), "users", uid, "watchlist", symbol.toUpperCase()),
  );
}
