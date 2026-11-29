"use server";

import "server-only";

import { z } from "zod";

import { getCurrentUser } from "@/lib/session";
import { getLocationChildren, searchLocations } from "@/lib/queries/locations";
import type { LocationOption, LocationSearchResult } from "@/lib/geo/levels";
import { consumeRateLimit, RATE_LIMITS } from "@/lib/rate-limit";

/**
 * Read-only lookups for the client-side location picker. The tree is ~6k
 * rows, far too many to ship to the browser, so the picker loads one level
 * at a time. Signed-in users only, to keep the endpoints from being scraped.
 */

const parentSchema = z.number().int().positive().nullable();
const parentsSchema = z.array(parentSchema).min(1).max(12);
const querySchema = z.string().trim().min(2).max(60);

export async function loadLocationChildren(
  parentId: number | null,
): Promise<LocationOption[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const allowed = await consumeRateLimit(
    `app:locationSearch:${user.id}`,
    RATE_LIMITS.locationSearch,
  );
  if (!allowed.ok) return [];
  const parsed = parentSchema.safeParse(parentId);
  if (!parsed.success) return [];
  return getLocationChildren(parsed.data);
}

/**
 * Load all branches needed to hydrate an existing location trail in one
 * client round trip. Next.js dispatches client-called Server Actions
 * sequentially, so calling `loadLocationChildren` once per ancestor makes a
 * saved address appear to load one select at a time.
 */
export async function loadLocationBranches(
  parentIds: (number | null)[],
): Promise<Record<string, LocationOption[]>> {
  const user = await getCurrentUser();
  if (!user) return {};
  const parsed = parentsSchema.safeParse(parentIds);
  if (!parsed.success) return {};

  const unique = [...new Set(parsed.data)];
  const entries = await Promise.all(
    unique.map(async (parentId) => [
      String(parentId ?? "root"),
      await getLocationChildren(parentId),
    ] as const),
  );
  return Object.fromEntries(entries);
}

export async function findLocations(query: string): Promise<LocationSearchResult[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const allowed = await consumeRateLimit(
    `app:locationSearch:${user.id}`,
    RATE_LIMITS.locationSearch,
  );
  if (!allowed.ok) return [];
  const parsed = querySchema.safeParse(query);
  if (!parsed.success) return [];
  return searchLocations(parsed.data, 12);
}
