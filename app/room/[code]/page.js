"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Board from "../../../components/Board";
import { BOARD } from "../../../lib/board";

const POLL_MS = 1500;

function Bunting() {
  return (
    <div className="bunting">
      {Array.from({ length: 30 }).map((_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export default function RoomPage() {
  const params = useParams();
  const code = (params.code || "").toString().toUpperCase();

  const [playerId, setPlayerId] = useState(null);
  const [nameInput, setNameInput] = useState("");
  const [joinError, setJoinError] = useState("");
  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [acting, setActing] = useState(false);
  const pollRef = useRef(null);

  useEffect(() => {
    const savedId = localStorage.getItem(`himal:${code}:playerId`);
    if (savedId) setPlayerId(savedId);
  }, [code]);

  const fetchState = useCallback(async () => {
    if (!code) return;
    try {
      const res = await fetch(`/api/room/state?code=${code}&playerId=${playerId || ""}`);
      const data = await res.json();
      if (res.ok) setState(data.state);
    } catch (e) {
      // network hiccup, ignore this tick
    }
  }, [code, playerId]);

  useEffect(() => {
    fetchState();
    pollRef.current = setInterval(fetchState, POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [fetchState]);

  async function doAction(action, payload) {
    if (!playerId) return;
    setActing(true);
    setError("");
    try {
      const res = await fetch("/api/room/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, playerId, action, payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Action failed.");
      } else {
        setState(data.state);
      }
    } catch (e) {
      setError("Network error — check connection and try again.");
    }
    setActing(false);
  }

  async function handleJoinInline() {
    setJoinError("");
    try {
      const res = await fetch("/api/room/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, name: nameInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not join.");
      localStorage.setItem(`himal:${code}:playerId`, data.playerId);
      localStorage.setItem(`himal:${code}:name`, nameInput);
      setPlayerId(data.playerId);
      setState(data.state);
    } catch (e) {
      setJoinError(e.message);
    }
  }

  if (!code) return null;

  // Not yet joined on this device
  if (!playerId) {
    return (
      <div className="page">
        <Bunting />
        <div className="center-shell">
          <div className="card" style={{ maxWidth: 420, width: "100%" }}>
            <h2 style={{ marginTop: 0 }}>Join room {code}</h2>
            <label style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-soft)" }}>Your name</label>
            <div style={{ margin: "6px 0 14px" }}>
              <input type="text" value={nameInput} onChange={(e) => setNameInput(e.target.value)} maxLength={18} />
            </div>
            {joinError && <div style={{ color: "var(--crimson)", fontWeight: 600, marginBottom: 10 }}>{joinError}</div>}
            <button className="btn btn-secondary" style={{ width: "100%" }} disabled={!nameInput.trim()} onClick={handleJoinInline}>
              Join garu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!state) {
    return (
      <div className="page">
        <div className="center-shell">Loading room…</div>
      </div>
    );
  }

  const me = state.players.find((p) => p.id === playerId);
  const isHost = state.hostId === playerId;
  const currentPlayer = state.players[state.turnIndex];
  const myTurn = currentPlayer?.id === playerId;

  return (
    <div className="page">
      <Bunting />
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "20px 16px 60px", width: "100%" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 30, color: "var(--crimson)" }}>हिमाल व्यापार</h1>
            <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
              Room <b style={{ letterSpacing: 2 }}>{code}</b> · share this code with friends
            </div>
          </div>
          {!state.started && (
            <button
              className="btn btn-ghost"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
              }}
            >
              Copy invite link
            </button>
          )}
        </header>

        {!state.started ? (
          <Lobby state={state} isHost={isHost} onStart={() => doAction("start")} error={error} />
        ) : (
          <div className="game-layout">
            <div className="board-col">
              <Board state={state} />
              {state.finished && (
                <div className="card" style={{ marginTop: 14, textAlign: "center" }}>
                  <h2 style={{ margin: 0 }}>🏆 {state.players.find((p) => p.id === state.winner)?.name} le khel jityo!</h2>
                </div>
              )}
            </div>
            <div className="side-col">
              <TurnPanel
                state={state}
                me={me}
                myTurn={myTurn}
                acting={acting}
                error={error}
                doAction={doAction}
              />
              <PlayerList state={state} />
              <LogPanel state={state} />
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .game-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr);
          gap: 20px;
          align-items: start;
        }
        .side-col {
          display: flex;
          flex-direction: column;
          gap: 14px;
          position: sticky;
          top: 16px;
        }
        @media (max-width: 880px) {
          .game-layout { grid-template-columns: 1fr; }
          .side-col { position: static; }
        }
      `}</style>
    </div>
  );
}

function Lobby({ state, isHost, onStart, error }) {
  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h2 style={{ marginTop: 0 }}>Lobby</h2>
      <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>Waiting for players to join. 2–6 players needed.</p>
      <ul style={{ listStyle: "none", padding: 0, margin: "14px 0" }}>
        {state.players.map((p) => (
          <li key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: p.color, display: "inline-block" }} />
            <span style={{ fontWeight: 600 }}>{p.name}</span>
            {p.id === state.hostId && <span className="badge" style={{ background: "var(--marigold)" }}>Host</span>}
          </li>
        ))}
      </ul>
      {error && <div style={{ color: "var(--crimson)", fontWeight: 600, marginBottom: 10 }}>{error}</div>}
      {isHost ? (
        <button className="btn btn-primary" disabled={state.players.length < 2} onClick={onStart}>
          {state.players.length < 2 ? "Need at least 2 players" : "Khel suru garnu"}
        </button>
      ) : (
        <p style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>Waiting for the host to start the game…</p>
      )}
    </div>
  );
}

function money(n) {
  return `Rs ${n.toLocaleString("en-IN")}`;
}

function TurnPanel({ state, me, myTurn, acting, error, doAction }) {
  const currentPlayer = state.players[state.turnIndex];
  const pendingSpace = state.pendingDecision ? BOARD[state.pendingDecision.index] : null;
  const canBuild = me && !me.bankrupt;

  const myBuildable = canBuild
    ? BOARD.filter(
        (s) =>
          s.type === "property" &&
          state.ownership[s.i] === me.id &&
          groupFullyOwned(state, s.group, me.id)
      )
    : [];

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <h3 style={{ margin: 0 }}>Turn: {currentPlayer?.name}{myTurn ? " (timro!)" : ""}</h3>
        {state.dice && (
          <div style={{ fontSize: 20, fontWeight: 800 }}>
            🎲 {state.dice[0]} + {state.dice[1]}
          </div>
        )}
      </div>

      {me && (
        <div style={{ fontSize: 14, marginBottom: 12, color: "var(--ink-soft)" }}>
          Your money: <b style={{ color: "var(--ink)" }}>{money(me.money)}</b>
          {me.inJail && <span style={{ color: "var(--crimson)", fontWeight: 700 }}> · Jail ma ({me.jailTurns}/3)</span>}
          {me.jailCards > 0 && <span> · 🎫 {me.jailCards} jail card</span>}
        </div>
      )}

      {error && <div style={{ color: "var(--crimson)", fontWeight: 600, marginBottom: 10, fontSize: 13.5 }}>{error}</div>}

      {state.finished ? (
        <p style={{ color: "var(--ink-soft)" }}>Game khatam bhayo.</p>
      ) : myTurn ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {pendingSpace ? (
            <>
              <p style={{ fontSize: 13.5, margin: 0 }}>
                <b>{pendingSpace.name}</b> kinne? Price: {money(pendingSpace.price)}
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-gold" disabled={acting || me.money < pendingSpace.price} onClick={() => doAction("buy")}>
                  Kinnu
                </button>
                <button className="btn btn-outline" disabled={acting} onClick={() => doAction("skip")}>
                  Chhodnu
                </button>
              </div>
            </>
          ) : me?.inJail && !state.hasRolledThisTurn ? (
            <>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn btn-primary" disabled={acting} onClick={() => doAction("roll")}>
                  Dice roll (double = chhutcha)
                </button>
                <button className="btn btn-gold" disabled={acting || me.money < 50} onClick={() => doAction("payJailFine")}>
                  Rs 50 fine tirnu
                </button>
                {me.jailCards > 0 && (
                  <button className="btn btn-secondary" disabled={acting} onClick={() => doAction("useJailCard")}>
                    Jail card use garnu
                  </button>
                )}
              </div>
            </>
          ) : !state.hasRolledThisTurn || state.doublesCount > 0 ? (
            <button className="btn btn-primary" disabled={acting} onClick={() => doAction("roll")}>
              {state.doublesCount > 0 ? "Double! Feri roll garnu" : "Dice roll garnu"}
            </button>
          ) : (
            <button className="btn btn-secondary" disabled={acting} onClick={() => doAction("endTurn")}>
              Turn sakau
            </button>
          )}

          {myBuildable.length > 0 && !pendingSpace && (
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10, marginTop: 4 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--ink-soft)", marginBottom: 6 }}>
                Ghar banau (pura group cha):
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {myBuildable.map((s) => (
                  <button
                    key={s.i}
                    className="btn btn-outline"
                    style={{ fontSize: 12, padding: "6px 10px" }}
                    disabled={acting || (state.houses[s.i] || 0) >= 5 || me.money < s.house}
                    onClick={() => doAction("buildHouse", { index: s.i })}
                  >
                    {s.name} ({(state.houses[s.i] || 0) >= 5 ? "hotel" : `${state.houses[s.i] || 0}→${(state.houses[s.i] || 0) + 1}`}, Rs {s.house})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>Waiting for {currentPlayer?.name}'s turn…</p>
      )}
    </div>
  );
}

function groupFullyOwned(state, group, playerId) {
  const spaces = BOARD.filter((s) => s.group === group);
  return spaces.length > 0 && spaces.every((s) => state.ownership[s.i] === playerId);
}

function PlayerList({ state }) {
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Khelaadi</h3>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {state.players.map((p, idx) => (
          <li
            key={p.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "7px 0",
              borderBottom: "1px solid var(--line)",
              opacity: p.bankrupt ? 0.4 : 1,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 11, height: 11, borderRadius: "50%", background: p.color, display: "inline-block" }} />
              <span style={{ fontWeight: idx === state.turnIndex ? 800 : 500 }}>
                {p.name} {idx === state.turnIndex && !state.finished ? "▶" : ""}
              </span>
              {p.bankrupt && <span className="badge" style={{ background: "#ddd" }}>Bankrupt</span>}
            </span>
            <b>{money(p.money)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LogPanel({ state }) {
  return (
    <div className="card" style={{ maxHeight: 260, overflowY: "auto" }}>
      <h3 style={{ marginTop: 0 }}>Khel ko haal</h3>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: 13, display: "flex", flexDirection: "column", gap: 6 }}>
        {state.log.map((entry, i) => (
          <li key={i} style={{ color: "var(--ink-soft)" }}>
            {entry.msg}
          </li>
        ))}
      </ul>
    </div>
  );
}
