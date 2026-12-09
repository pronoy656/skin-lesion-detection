/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

/**
 * Illustrated doctor portraits (DiceBear "avataaars", CC BY 4.0, Pablo Stanley).
 * Each specialist gets a fixed look: white coat, friendly face, own hair and skin tone.
 */
const LOOKS: Record<string, Record<string, string>> = {
  "doc-thorne": { top: "shortFlat", hairColor: "4a312c", skinColor: "edb98a", facialHair: "beardLight", facialHairColor: "4a312c", facialHairProbability: "100", backgroundColor: "c9e3ff" },
  "doc-rahman": { top: "straight02", hairColor: "2c1b18", skinColor: "d08b5b", backgroundColor: "d6ecff" },
  "doc-lin": { top: "bob", hairColor: "2c1b18", skinColor: "ffdbb4", accessories: "prescription02", accessoriesProbability: "100", backgroundColor: "c4f0e2" },
  "doc-chowdhury": { top: "shortWaved", hairColor: "2c1b18", skinColor: "ae5d29", facialHair: "beardMedium", facialHairColor: "2c1b18", facialHairProbability: "100", backgroundColor: "ffe3c2" },
  "doc-karim": { top: "hijab", hatColor: "0b72e0", skinColor: "d08b5b", backgroundColor: "dde4ff" },
};

const BASE = {
  clothing: "blazerAndShirt",
  clothesColor: "ffffff",
  mouth: "smile",
  eyes: "happy",
  eyebrows: "defaultNatural",
  accessoriesProbability: "0",
  facialHairProbability: "0",
};

export function doctorAvatarUrl(id: string) {
  const params = new URLSearchParams({ seed: id, ...BASE, ...(LOOKS[id] ?? {}) });
  return `https://api.dicebear.com/9.x/avataaars/svg?${params.toString()}`;
}

export function DoctorAvatar({ id, name, className }: { id: string; name: string; className?: string }) {
  return (
    <img
      src={doctorAvatarUrl(id)}
      alt={name}
      width={96}
      height={96}
      loading="lazy"
      decoding="async"
      className={cn("block shrink-0 bg-[var(--primary-tint)] object-cover", className)}
    />
  );
}
