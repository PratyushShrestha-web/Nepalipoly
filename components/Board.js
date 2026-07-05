"use client";

import { BOARD, GROUP_COLORS } from "../lib/board";
import { gridPos } from "../lib/gridPos";

const TYPE_ICON = {
  "corner-go": "➜",
  "corner-jail": "⛓",
  "corner-parking": "☕",
  "corner-gotojail": "🚔",
  railroad: "✈",
  utility: "⚡",
  chance: "❓",
  chest: "🎁",
  tax: "𝓡",
};

function Pips({ count }) {
  if (!count) return null;
  if (count === 5) {
    return <div className="pip hotel">H</div>;
  }
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="pip" />
      ))}
    </div>
  );
}

export default function Board({ state }) {
  const { players, ownership, houses, pendingDecision } = state;

  return (
    <div className="board-grid">
      {BOARD.map((space) => {
        const { row, col } = gridPos(space.i);
        const isCorner = space.i % 10 === 0;
        const ownerId = ownership[space.i];
        const owner = players.find((p) => p.id === ownerId);
        const tokensHere = players.filter((p) => !p.bankrupt && p.position === space.i);
        const isPending = pendingDecision?.index === space.i;

        return (
          <div
            key={space.i}
            className={`space ${isCorner ? "corner" : ""} ${isPending ? "pending" : ""}`}
            style={{ gridRow: row, gridColumn: col }}
          >
            {space.group && <div className="group-bar" style={{ background: GROUP_COLORS[space.group] }} />}
            <div className="space-body">
              <div className="space-name">
                {TYPE_ICON[space.type] ? `${TYPE_ICON[space.type]} ` : ""}
                {space.name}
              </div>
              {space.price && !ownerId && <div className="space-price">Rs {space.price}</div>}
              {owner && (
                <div className="space-owner" style={{ color: owner.color }}>
                  ● {owner.name}
                </div>
              )}
              {space.type === "property" && <Pips count={houses[space.i] || 0} />}
            </div>
            {tokensHere.length > 0 && (
              <div className="tokens">
                {tokensHere.map((p) => (
                  <div key={p.id} className="token" style={{ background: p.color }} title={p.name}>
                    {p.name[0].toUpperCase()}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="board-center">
        <div className="board-center-title">हिमाल व्यापार</div>
        <div className="board-center-sub">Himal Vyapar</div>
      </div>

      <style jsx>{`
        .board-grid {
          display: grid;
          grid-template-columns: repeat(11, minmax(0, 1fr));
          grid-template-rows: repeat(11, minmax(0, 1fr));
          width: 100%;
          aspect-ratio: 1 / 1;
          gap: 2px;
          background: var(--line);
          border: 3px solid var(--ink);
          border-radius: 10px;
          padding: 2px;
        }
        .space {
          position: relative;
          background: var(--paper);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .space.pending {
          box-shadow: inset 0 0 0 2px var(--marigold);
        }
        .space.corner {
          background: #efe6cf;
        }
        .group-bar {
          height: 14%;
          min-height: 6px;
          width: 100%;
        }
        .space-body {
          flex: 1;
          padding: 3px 4px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 0;
        }
        .space-name {
          font-size: 8.5px;
          font-weight: 700;
          line-height: 1.15;
          color: var(--ink);
          word-break: break-word;
        }
        .space-price {
          font-size: 8px;
          color: var(--ink-soft);
          font-weight: 600;
        }
        .space-owner {
          font-size: 7.5px;
          font-weight: 700;
        }
        .pip {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--prayer-green);
        }
        .pip.hotel {
          width: auto;
          height: auto;
          border-radius: 3px;
          background: var(--crimson);
          color: #fff;
          font-size: 7px;
          font-weight: 800;
          padding: 0 3px;
        }
        .tokens {
          position: absolute;
          bottom: 2px;
          right: 2px;
          display: flex;
          flex-wrap: wrap;
          gap: 1px;
          max-width: 70%;
          justify-content: flex-end;
        }
        .token {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 1.3px solid #fff;
          color: #fff;
          font-size: 7px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 1px 3px rgba(0,0,0,0.4);
        }
        .board-center {
          grid-row: 2 / 11;
          grid-column: 2 / 11;
          background: var(--cream);
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          border: 2px dashed var(--line);
        }
        .board-center-title {
          font-family: "Yatra One", cursive;
          font-size: clamp(20px, 4vw, 40px);
          color: var(--crimson);
        }
        .board-center-sub {
          font-size: clamp(11px, 1.4vw, 16px);
          color: var(--himal-blue);
          font-weight: 600;
          letter-spacing: 1px;
        }
        @media (max-width: 640px) {
          .space-name { font-size: 6.5px; }
          .space-price, .space-owner { font-size: 6px; }
        }
      `}</style>
    </div>
  );
}
