const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = [
  { id: "h", symbol: "♥", name: "Cơ", red: true },
  { id: "d", symbol: "♦", name: "Rô", red: true },
  { id: "s", symbol: "♠", name: "Bích", red: false },
  { id: "c", symbol: "♣", name: "Chuồn", red: false },
];

const RANK_NAME = {
  A: "Át",
  J: "Bồi",
  Q: "Đầm",
  K: "Già",
};

/** Cards missing from the 45/54 album screenshots. */
export const ALBUM_MISSING = ["2c", "4c", "6h", "6s", "9d", "jh", "js", "ks", "joker2"];

function buildDeck() {
  const cards = [
    {
      id: "joker1",
      rank: "Joker",
      suit: null,
      symbol: "J",
      label: "Joker bạc",
      note: "Joker trong hộp",
      red: false,
    },
  ];

  for (const rank of RANKS) {
    for (const suit of SUITS) {
      cards.push({
        id: `${rank.toLowerCase()}${suit.id}`,
        rank,
        suit: suit.id,
        symbol: suit.symbol,
        label: `${rank}${suit.symbol}`,
        note: `${RANK_NAME[rank] ?? rank} ${suit.name}`,
        red: suit.red,
      });
    }
  }

  cards.push({
    id: "joker2",
    rank: "Joker",
    suit: null,
    symbol: "J",
    label: "Joker còn lại",
    note: "Joker thứ hai",
    red: false,
  });

  return cards;
}

export const DECK = buildDeck();
export const CARD_IDS = new Set(DECK.map((card) => card.id));

export function albumOwned(cardId) {
  return !ALBUM_MISSING.includes(cardId);
}

export function deckById() {
  return Object.fromEntries(DECK.map((card) => [card.id, card]));
}
