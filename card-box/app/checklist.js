"use client";

import { useEffect, useMemo, useState } from "react";
import { DECK } from "../lib/cards.js";

const SUIT_ORDER = [
  { id: "h", title: "Cơ" },
  { id: "d", title: "Rô" },
  { id: "s", title: "Bích" },
  { id: "c", title: "Chuồn" },
];

export function Checklist() {
  const [owned, setOwned] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  const [showAlbum, setShowAlbum] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/cards", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("load failed");
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setOwned(data.owned);
      })
      .catch(() => {
        if (!cancelled) setError("Chưa tải được checklist. Mở lại trang.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    if (!owned) return { have: 0, missing: [] };
    const missing = DECK.filter((card) => !owned[card.id]);
    return { have: DECK.length - missing.length, missing };
  }, [owned]);

  async function toggle(card) {
    if (!owned || saving) return;
    const next = !owned[card.id];
    setOwned({ ...owned, [card.id]: next });
    setSaving(card.id);
    setError("");
    try {
      const response = await fetch("/api/cards", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: card.id, owned: next }),
      });
      if (!response.ok) throw new Error("save failed");
      const data = await response.json();
      setOwned(data.owned);
    } catch {
      setOwned(owned);
      setError("Chưa lưu được. Bấm lại lá đó.");
    } finally {
      setSaving("");
    }
  }

  async function resetAlbum() {
    if (saving) return;
    setSaving("reset");
    setError("");
    try {
      const response = await fetch("/api/cards/reset", { method: "POST" });
      if (!response.ok) throw new Error("reset failed");
      const data = await response.json();
      setOwned(data.owned);
    } catch {
      setError("Chưa đặt lại được. Thử lại.");
    } finally {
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
          Danh sách ban đầu lấy từ ảnh hộp thẻ 45/54. Không thấy lá trùng. Tick một lá khi đã nhặt được.
          Trạng thái được lưu, mở lại trên điện thoại hoặc laptop vẫn còn.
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
            <strong>0</strong>
            <span>Lá trùng</span>
          </div>
        </div>
      </header>

      {error ? <p className="error">{error}</p> : null}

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
                  onClick={() => toggle(card)}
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
                    onToggle={toggle}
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
                      onToggle={toggle}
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
