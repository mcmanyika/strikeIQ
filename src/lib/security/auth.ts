import "server-only";

import { NextRequest } from "next/server";
import {
  isFirebaseAdminConfigured,
  verifyIdToken,
} from "@/lib/firebase/admin";

export type AuthContext = {
  uid: string;
  email: string | null;
  role: "user" | "admin";
};

export async function requireUser(
  request: NextRequest,
): Promise<AuthContext | { error: string; status: number }> {
  if (!isFirebaseAdminConfigured()) {
    return {
      error: "Firebase Admin is not configured on the server.",
      status: 503,
    };
  }

  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) {
    return { error: "Missing bearer token.", status: 401 };
  }

  try {
    const decoded = await verifyIdToken(header.slice(7));
    const role =
      decoded.role === "admin" || decoded.admin === true ? "admin" : "user";
    return {
      uid: decoded.uid,
      email: decoded.email ?? null,
      role,
    };
  } catch {
    return { error: "Invalid or expired token.", status: 401 };
  }
}

export async function optionalUser(
  request: NextRequest,
): Promise<AuthContext | null> {
  const result = await requireUser(request);
  if ("error" in result) return null;
  return result;
}
