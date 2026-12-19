import { sql } from "./db.js";
import { CARD_IDS, DECK, albumOwned } from "./cards.js";

export function ownerKey(identity) {
  const stage = identity.stage === "preview" ? "preview" : "live";
  return `${identity.sub}:${stage}`;
}

export async function readProgress(owner) {
  let rows = await sql(
    "select card_id, owned from card_progress where owner = $1",
    [owner],
  );
  if (rows.length === 0) {
    await seedAlbum(owner);
    rows = await sql(
      "select card_id, owned from card_progress where owner = $1",
      [owner],
    );
  }
  const owned = {};
  for (const card of DECK) owned[card.id] = false;
  for (const row of rows) {
    if (CARD_IDS.has(row.card_id)) owned[row.card_id] = row.owned === true;
  }
  return owned;
}

async function seedAlbum(owner) {
  for (const card of DECK) {
    await sql(
      `insert into card_progress (owner, card_id, owned)
       values ($1, $2, $3)
       on conflict (owner, card_id) do nothing`,
      [owner, card.id, albumOwned(card.id)],
    );
  }
}

export async function setCard(owner, cardId, owned) {
  if (!CARD_IDS.has(cardId)) {
    const error = new Error("unknown card");
    error.status = 400;
    throw error;
  }
  await readProgress(owner);
  await sql(
    `insert into card_progress (owner, card_id, owned, updated_at)
     values ($1, $2, $3, now())
     on conflict (owner, card_id)
     do update set owned = excluded.owned, updated_at = now()`,
    [owner, cardId, owned],
  );
  return readProgress(owner);
}

export async function resetAlbum(owner) {
  await sql("delete from card_progress where owner = $1", [owner]);
  return readProgress(owner);
}
