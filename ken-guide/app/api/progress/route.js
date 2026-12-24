import { requireIdentity } from "../../../cursor/identity.js";
import { ownerKey, readProgress, setStep } from "../../../lib/progress.js";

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
  const done = await readProgress(ownerKey(identity));
  return json({ done });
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

  if (!body || typeof body.id !== "string" || typeof body.done !== "boolean") {
    return json({ error: "invalid step" }, 400);
  }

  try {
    const done = await setStep(ownerKey(identity), body.id, body.done);
    return json({ done });
  } catch (error) {
    if (error?.status === 400) return json({ error: "unknown step" }, 400);
    throw error;
  }
}
