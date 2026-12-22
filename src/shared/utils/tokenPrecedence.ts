/**
 * Menentukan tokenId efektif yang ditampilkan widget.
 *
 * Backend resolver didahulukan karena alias DB adalah sumber kebenaran
 * (dapat memaku URL ke token yang benar), sedangkan mapping on-chain
 * `articleURLToId` bisa ditimpa mint duplikat (last write wins).
 */
export function pickEffectiveTokenId(input: {
  backendTokenId?: number | null;
  primaryTokenId?: number | null;
  altTokenId?: number | null;
}): number {
  const backend = Number(input.backendTokenId ?? 0);
  if (Number.isFinite(backend) && backend > 0) return backend;

  const primary = Number(input.primaryTokenId ?? 0);
  if (Number.isFinite(primary) && primary > 0) return primary;

  const alt = Number(input.altTokenId ?? 0);
  if (Number.isFinite(alt) && alt > 0) return alt;

  return 0;
}
