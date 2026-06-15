import { notFound } from "next/navigation";
import Link from "next/link";

export default async function WalletPage({
  params,
}: {
  params: { address: string };
}) {
  const address = params.address;
  if (!address.startsWith("0x")) notFound();

  let tokenIds: number[] = [];
  try {
    const res = await fetch(`https://api.normies.art/holders/${address}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) notFound();
    const data = await res.json();
    tokenIds = data.tokens ?? data.tokenIds ?? [];
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen bg-paper">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-amber mb-3">
          Wallet Holdings
        </div>
        <h1 className="font-display text-4xl font-extrabold text-ink mb-2 break-all">
          {address.slice(0, 6)}…{address.slice(-4)}
        </h1>
        <p className="font-mono text-xs text-muted mb-10">
          {tokenIds.length} Normie{tokenIds.length !== 1 ? "s" : ""} held
        </p>

        {tokenIds.length === 0 ? (
          <p className="font-mono text-sm text-muted">
            No Normies found for this address.
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {tokenIds.map((id) => (
              <Link key={id} href={`/specimen/${id}`} className="block">
                <div className="border border-line bg-card hover:border-amber transition-colors">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://api.normies.art/normie/${id}/image.svg`}
                    alt={`Normie #${id}`}
                    className="w-full"
                    style={{ imageRendering: "pixelated" }}
                    loading="lazy"
                  />
                  <div className="p-2">
                    <span className="font-mono text-[10px] text-muted">#{id}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}