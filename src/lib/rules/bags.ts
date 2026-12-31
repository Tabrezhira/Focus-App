// Rules for the 3 bags of apps that stay open during a lock.
import { z } from 'zod';

/** Most apps in one bag. */
export const MAX_APPS = 6;

/** The bags are counted from 1. */
export const BAGS = [1, 2, 3] as const;

const bagsSchema = z.object({
  /** The bag that a lock uses. */
  chosen: z.number().int().min(1).max(BAGS.length),
  /** The apps in each bag, in the order they were packed. */
  bags: z.array(z.array(z.string())).length(BAGS.length),
});

/** All bags. */
export type Bags = z.infer<typeof bagsSchema>;

/** Checks the bags from the lock module. Throws if they aren't valid. */
export const parseBags = (value: unknown): Bags => bagsSchema.parse(value);

/** The apps in the bag that a lock uses. */
export const packedIn = ({ chosen, bags }: Bags): string[] => bags[chosen - 1] ?? [];

/** Packs an app. Returns null if the bag is full. */
export function addApp(packed: string[], app: string): string[] | null {
  if (packed.includes(app)) return packed;
  return packed.length < MAX_APPS ? [...packed, app] : null;
}

/** The chosen bag on the Start page. An empty one is allowed, so this says what still works. */
export function bagText(bag: number, apps: number): string {
  if (apps === 0) return `Bag ${bag} is empty, so only Phone, Clock and Settings work`;
  return `Bag ${bag}, ${apps} ${apps === 1 ? 'app' : 'apps'}`;
}
