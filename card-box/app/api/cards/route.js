import { requireIdentity } from "../../../cursor/identity.js";
import { readProgress, setCard, ownerKey } from "../../../lib/progress.js";

export const dynamic = "force-dynamic";

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export async function GET(request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  const owned = await readProgress(ownerKey(identity));
  return json({ owned });
}

export async function POST(request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  if (!body || typeof body.id !== "string" || typeof body.owned !== "boolean") {
    return json({ error: "invalid card" }, 400);
  }

  try {
    const owned = await setCard(ownerKey(identity), body.id, body.owned);
    return json({ owned });
  } catch (error) {
    if (error?.status === 400) return json({ error: "unknown card" }, 400);
    throw error;
  }
}
