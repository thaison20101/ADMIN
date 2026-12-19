"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALBUM_MISSING, DECK } from "../lib/cards.js";

const SUIT_ORDER = [
  { id: "h", title: "Cơ" },
  { id: "d", title: "Rô" },
  { id: "s", title: "Bích" },
  { id: "c", title: "Chuồn" },
];

const CARD_BY_ID = Object.fromEntries(DECK.map((card) => [card.id, card]));

export function Checklist() {
  const [owned, setOwned] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  const [showAlbum, setShowAlbum] = useState(false);
  const [lastChange, setLastChange] = useState(null);
  const savingRef = useRef("");
  const ownedRef = useRef(null);

  const applyOwned = useCallback((next) => {
    ownedRef.current = next;
    setOwned(next);
  }, []);

  const loadCards = useCallback(async () => {
    if (savingRef.current) return;
    const response = await fetch("/api/cards", { cache: "no-store" });
    if (!response.ok) throw new Error("load failed");
    const data = await response.json();
    if (!savingRef.current) applyOwned(data.owned);
  }, [applyOwned]);

  useEffect(() => {
    let cancelled = false;
    loadCards().catch(() => {
      if (!cancelled) setError("Chưa tải được checklist. Mở lại trang.");
    });

    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      loadCards().catch(() => undefined);
    };
    const timer = window.setInterval(refresh, 4000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [loadCards]);

  const stats = useMemo(() => {
    if (!owned) return { have: 0, missing: [], marked: [] };
    const missing = DECK.filter((card) => !owned[card.id]);
    const marked = ALBUM_MISSING.filter((id) => owned[id]).map((id) => CARD_BY_ID[id]);
    return { have: DECK.length - missing.length, missing, marked };
  }, [owned]);

  async function saveCard(card, nextOwned) {
    const current = ownedRef.current;
    if (!current || savingRef.current) return;
    const previous = current[card.id];
    savingRef.current = card.id;
    setSaving(card.id);
    setError("");
    applyOwned({ ...current, [card.id]: nextOwned });
    try {
      const response = await fetch("/api/cards", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: card.id, owned: nextOwned }),
      });
      if (!response.ok) throw new Error("save failed");
      const data = await response.json();
      applyOwned(data.owned);
      setLastChange({ id: card.id, label: card.label, owned: previous });
    } catch {
      applyOwned(current);
      setError("Chưa lưu được. Bấm lại lá đó.");
    } finally {
      savingRef.current = "";
      setSaving("");
    }
  }

  async function undoLast() {
    if (!lastChange) return;
    const card = CARD_BY_ID[lastChange.id];
    if (!card) return;
    await saveCard(card, lastChange.owned);
    setLastChange(null);
  }

  async function resetAlbum() {
    if (savingRef.current) return;
    savingRef.current = "reset";
    setSaving("reset");
    setError("");
    try {
      const response = await fetch("/api/cards/reset", { method: "POST" });
      if (!response.ok) throw new Error("reset failed");
      const data = await response.json();
      applyOwned(data.owned);
      setLastChange(null);
    } catch {
      setError("Chưa đặt lại được. Thử lại.");
    } finally {
      savingRef.current = "";
      setSaving("");
    }
  }

  if (!owned) {
    return (
      <main className="page">
        <p className="status">{error || "Đang mở hộp thẻ…"}</p>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Hộp thẻ</p>
        <h1>Còn thiếu {stats.missing.length} lá</h1>
        <p className="lead">
          Tick một lá thì hàng đó biến mất. Điện thoại và laptop dùng chung danh sách này.
          Nếu bấm nhầm, bấm Hoàn tác hoặc trả lá đó về danh sách thiếu.
        </p>
        <div className="stats">
          <div>
            <strong>{stats.have}/54</strong>
            <span>Đã có</span>
          </div>
          <div>
            <strong>{stats.missing.length}</strong>
            <span>Còn thiếu</span>
          </div>
          <div>
            <strong>{stats.marked.length}</strong>
            <span>Vừa đánh dấu</span>
          </div>
        </div>
      </header>

      {error ? <p className="error">{error}</p> : null}

      {lastChange ? (
        <p className="undo">
          <span>
            {lastChange.owned ? "Đã trả lại" : "Đã bỏ"} {lastChange.label}.
          </span>
          <button type="button" onClick={undoLast} disabled={saving !== ""}>
            Hoàn tác
          </button>
        </p>
      ) : null}

      <section className="missing">
        <h2>Lá còn thiếu</h2>
        {stats.missing.length === 0 ? (
          <p className="done">Đủ 54 lá.</p>
        ) : (
          <ul>
            {stats.missing.map((card) => (
              <li key={card.id}>
                <button
                  type="button"
                  className={`miss-card ${card.red ? "red" : ""}`}
                  onClick={() => saveCard(card, true)}
                  disabled={saving !== ""}
                >
                  <span className="rank">{card.label}</span>
                  <span className="note">{card.note}</span>
                  <span className="action">Đánh dấu đã có</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {stats.marked.length > 0 ? (
        <section className="marked">
          <h2>Đã đánh dấu, bấm nếu bấm nhầm</h2>
          <ul>
            {stats.marked.map((card) => (
              <li key={card.id}>
                <button
                  type="button"
                  className={`miss-card ${card.red ? "red" : ""}`}
                  onClick={() => saveCard(card, false)}
                  disabled={saving !== ""}
                >
                  <span className="rank">{card.label}</span>
                  <span className="note">{card.note}</span>
                  <span className="action">Trả lại</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="album">
        <button
          type="button"
          className="toggle-album"
          onClick={() => setShowAlbum((value) => !value)}
        >
          {showAlbum ? "Ẩn cả bộ 54 lá" : "Xem cả bộ 54 lá"}
        </button>
        {showAlbum ? (
          <div className="suits">
            <div className="suit">
              <h3>Joker</h3>
              <div className="grid jokers">
                {DECK.filter((card) => card.suit === null).map((card) => (
                  <CardButton
                    key={card.id}
                    card={card}
                    owned={owned[card.id]}
                    disabled={saving !== ""}
                    onToggle={(item) => saveCard(item, !owned[item.id])}
                  />
                ))}
              </div>
            </div>
            {SUIT_ORDER.map((suit) => (
              <div className="suit" key={suit.id}>
                <h3>{suit.title}</h3>
                <div className="grid">
                  {DECK.filter((card) => card.suit === suit.id).map((card) => (
                    <CardButton
                      key={card.id}
                      card={card}
                      owned={owned[card.id]}
                      disabled={saving !== ""}
                      onToggle={(item) => saveCard(item, !owned[item.id])}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <footer className="foot">
        <button type="button" onClick={resetAlbum} disabled={saving !== ""}>
          Đặt lại theo ảnh 45/54
        </button>
      </footer>
    </main>
  );
}

function CardButton({ card, owned, disabled, onToggle }) {
  return (
    <button
      type="button"
      className={`mini ${owned ? "have" : "need"} ${card.red ? "red" : ""}`}
      onClick={() => onToggle(card)}
      disabled={disabled}
      aria-pressed={owned}
      aria-label={`${card.label} ${owned ? "đã có" : "còn thiếu"}`}
    >
      {card.label}
    </button>
  );
}
