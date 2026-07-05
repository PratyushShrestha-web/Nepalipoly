"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function Bunting() {
  const spans = Array.from({ length: 24 });
  return (
    <div className="bunting">
      {spans.map((_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState("create");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/room/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create room.");
      localStorage.setItem(`himal:${data.code}:playerId`, data.playerId);
      localStorage.setItem(`himal:${data.code}:name`, name);
      router.push(`/room/${data.code}`);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  async function handleJoin() {
    setLoading(true);
    setError("");
    try {
      const roomCode = code.trim().toUpperCase();
      const res = await fetch("/api/room/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: roomCode, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not join room.");
      localStorage.setItem(`himal:${roomCode}:playerId`, data.playerId);
      localStorage.setItem(`himal:${roomCode}:name`, name);
      router.push(`/room/${roomCode}`);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <Bunting />
      <div className="center-shell">
        <div style={{ maxWidth: 460, width: "100%" }}>
          <div style={{ textAlign: "center", marginBottom: 26 }}>
            <h1 style={{ fontSize: 44, margin: 0, color: "var(--crimson)" }}>हिमाल व्यापार</h1>
            <h2 style={{ fontSize: 22, margin: "4px 0 0", color: "var(--himal-blue)" }}>Himal Vyapar</h2>
            <p style={{ color: "var(--ink-soft)", marginTop: 10, fontSize: 14.5 }}>
              A Nepal-themed property trading game — Dharan to Kathmandu, Manang to Mustang.
              Buy cities, collect rent, and try not to end up in Thuna (jail).
            </p>
          </div>

          <div className="card">
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              <button
                className="btn"
                style={{
                  flex: 1,
                  background: mode === "create" ? "var(--crimson)" : "transparent",
                  color: mode === "create" ? "#fff" : "var(--ink)",
                  border: mode === "create" ? "none" : "1.5px solid var(--line)",
                }}
                onClick={() => setMode("create")}
              >
                Naya room
              </button>
              <button
                className="btn"
                style={{
                  flex: 1,
                  background: mode === "join" ? "var(--himal-blue)" : "transparent",
                  color: mode === "join" ? "#fff" : "var(--ink)",
                  border: mode === "join" ? "none" : "1.5px solid var(--line)",
                }}
                onClick={() => setMode("join")}
              >
                Join room
              </button>
            </div>

            <label style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-soft)" }}>Your name</label>
            <div style={{ marginTop: 6, marginBottom: 14 }}>
              <input
                type="text"
                placeholder="e.g. Sagar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={18}
              />
            </div>

            {mode === "join" && (
              <>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-soft)" }}>Room code</label>
                <div style={{ marginTop: 6, marginBottom: 14 }}>
                  <input
                    type="text"
                    placeholder="e.g. AB3XZ"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    style={{ letterSpacing: 3, fontWeight: 700 }}
                  />
                </div>
              </>
            )}

            {error && (
              <div style={{ color: "var(--crimson)", fontSize: 13.5, marginBottom: 12, fontWeight: 600 }}>
                {error}
              </div>
            )}

            {mode === "create" ? (
              <button
                className="btn btn-primary"
                style={{ width: "100%" }}
                disabled={loading || !name.trim()}
                onClick={handleCreate}
              >
                {loading ? "Banaudai..." : "Room banau"}
              </button>
            ) : (
              <button
                className="btn btn-secondary"
                style={{ width: "100%" }}
                disabled={loading || !name.trim() || code.trim().length < 4}
                onClick={handleJoin}
              >
                {loading ? "Joining..." : "Room join garu"}
              </button>
            )}
          </div>

          <p style={{ textAlign: "center", fontSize: 12.5, color: "var(--ink-soft)", marginTop: 18 }}>
            2–6 players · share the room code with friends to play from their own homes
          </p>
        </div>
      </div>
    </div>
  );
}
