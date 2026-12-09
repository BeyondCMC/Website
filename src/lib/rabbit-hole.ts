// Shared helpers for the CMC Rabbit Hole pages.
import { getCollection, getEntry } from 'astro:content';

export async function rabbitHole() {
  const text = (await getEntry('pages', 'rabbit-hole'))!.data as any;
  const qs = (await getCollection('rabbit-hole', ({ data }) => !data.draft))
    .sort((a, b) => a.data.order - b.data.order);
  const count = (m: number) => qs.filter((q) => q.data.module === m).length;
  return { text, qs, count };
}

export const modulePath = (m: number) => `/rabbit-hole/module-${m}`;
