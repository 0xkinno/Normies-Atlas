const BASE = "https://api.normies.art";

export interface NormieTraits {
  raw: string;
  attributes: { trait_type: string; value: string }[];
}

export interface NormieData {
  id: number;
  traits: NormieTraits;
  pixels?: string;
  canvasInfo?: {
    level: number;
    action_points: number;
    customized: boolean;
  };
}

export async function fetchTraits(id: number): Promise<NormieTraits> {
  const res = await fetch(`${BASE}/normie/${id}/traits`, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`Normie ${id} not found`);
  return res.json();
}

export async function fetchPixels(id: number): Promise<string> {
  const res = await fetch(`${BASE}/normie/${id}/pixels`, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`Pixels for ${id} not found`);
  return res.text();
}

export async function fetchOwner(id: number): Promise<{ owner: string }> {
  const res = await fetch(`${BASE}/normie/${id}/owner`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Owner for ${id} not found`);
  return res.json();
}

export async function fetchCanvasInfo(id: number) {
  const res = await fetch(`${BASE}/normie/${id}/canvas/info`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchHoldings(address: string): Promise<{ tokens: number[] }> {
  const res = await fetch(`${BASE}/holders/${address}`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`No holdings for ${address}`);
  return res.json();
}

export async function fetchHistoryStats() {
  const res = await fetch(`${BASE}/history/stats`, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error("Stats unavailable");
  return res.json();
}

export async function fetchBurnedTokens(limit = 20, offset = 0) {
  const res = await fetch(`${BASE}/history/burned-tokens?limit=${limit}&offset=${offset}`, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error("Burns unavailable");
  return res.json();
}

export async function fetchVersionHistory(id: number) {
  const res = await fetch(`${BASE}/history/normie/${id}/versions`, { next: { revalidate: 300 } });
  if (!res.ok) return null;
  return res.json();
}

export function getTrait(traits: NormieTraits, type: string): string {
  return traits.attributes.find(a => a.trait_type === type)?.value ?? "—";
}

export function imageUrl(id: number) {
  return `${BASE}/normie/${id}/image.svg`;
}

export const TRAIT_CATEGORIES = [
    "Type", "Gender", "Age", "Hair Style", "Facial Feature", "Eyes", "Expression", "Accessory"
  ];
