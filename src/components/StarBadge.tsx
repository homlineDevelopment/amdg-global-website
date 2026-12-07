/**
 * Star-proof badge. Shows stars and "Verified" only for a real verified rating;
 * otherwise "Proof pending". Used by src/components/VentureCard.tsx.
 */
export default function StarBadge({ rating, verified }: { rating: number | null; verified: boolean }) {
  if (!verified || rating === null) return <span className="badge badge-pending">Proof pending</span>;
  const filled = Math.round(rating);
  return (
    <span className="badge" aria-label={`Rated ${rating.toFixed(1)} out of 5, verified`}>
      <span aria-hidden="true">{"★".repeat(filled) + "☆".repeat(5 - filled)}</span> {rating.toFixed(1)} Verified
    </span>
  );
}
