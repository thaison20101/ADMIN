import { sql } from "./db.js";
import { ALL_STEPS, STEP_IDS } from "./steps.js";

export function ownerKey(identity) {
  const stage = identity.stage === "preview" ? "preview" : "live";
  return `${identity.sub}:${stage}`;
}

export async function readProgress(owner) {
  const rows = await sql(
    "select step_id, done from guide_progress where owner = $1",
    [owner],
  );
  const done = {};
  for (const step of ALL_STEPS) done[step.id] = false;
  for (const row of rows) {
    if (STEP_IDS.has(row.step_id)) done[row.step_id] = row.done === true;
  }
  return done;
}

export async function setStep(owner, stepId, done) {
  if (!STEP_IDS.has(stepId)) {
    const error = new Error("unknown step");
    error.status = 400;
    throw error;
  }
  await sql(
    `insert into guide_progress (owner, step_id, done, updated_at)
     values ($1, $2, $3, now())
     on conflict (owner, step_id)
     do update set done = excluded.done, updated_at = now()`,
    [owner, stepId, done],
  );
  return readProgress(owner);
}
