import { requireIdentity } from "../../../../cursor/identity.js";
import { ownerKey, resetAlbum } from "../../../../lib/progress.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const owned = await resetAlbum(ownerKey(identity));
  return Response.json(
    { owned },
    { headers: { "cache-control": "private, no-store" } },
  );
}
