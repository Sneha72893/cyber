# 🛡️ Digital Fortress — Polyglot Cyber Defense

> A futuristic cyber fortress where **Rust** and **Go** are the dominant languages.  
> Python and C++ support the AI and crypto layers, while AI guardians patrol 24/7.

---

## 🗂️ Project Structure

```
cyber/
├── index.html              ← Frontend (served by Go)
├── style.css               ← Cyberpunk dark theme
├── fortress.js             ← Canvas animations + Go API client
│
├── rust-core/              🦀 RUST — Dominant Core Language
│   ├── Cargo.toml
│   └── src/
│       ├── lib.rs          ← Fortress types, threat engine, wall, guardians
│       └── main.rs         ← CLI binary: simulates a full attack wave
│
└── go-server/              ☁️ GO — Dominant Server Language
    ├── go.mod
    └── main.go             ← HTTP server + goroutines + SSE + REST API
```

---

## 🦀 Rust — Memory-Safe Threat Core

Rust is the **primary language** for the fortress engine:

| Module | What it does |
|--------|-------------|
| `ThreatPacket` | Immutable threat with SHA-256 fingerprint, ownership-safe |
| `FortressWall` | Owns 128 `RustBlock`s — no null pointers, no leaks |
| `ThreatDetector` | Signature scanner — zero-copy, no use-after-free |
| `AiGuardian` | Intercepts threats, typed error on energy depletion |
| `FortressError` | Typed errors — no panics, no `.unwrap()` in production |

### Run the Rust binary
```bash
cd rust-core
cargo run
```

---

## ☁️ Go — Concurrent Cloud Server

Go is the **primary language** for the server layer, using goroutines and channels:

| Goroutine | What it does |
|-----------|-------------|
| `ThreatSpawner` | Generates random threats at random intervals |
| `ThreatInterceptor` | Reads from channel, dispatches AI guardians |
| `GuardianRecharger` | Recharges depleted guardian energy every 8s |
| `EventBroadcaster` | Fans out threat events to all SSE subscribers |

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/status` | Live fortress snapshot (JSON) |
| `GET`  | `/api/guardians` | All guardians + energy/blocked stats |
| `POST` | `/api/scan` | Scan a payload for threats |
| `GET`  | `/api/events` | Server-Sent Events live threat stream |
| `GET`  | `/health` | Health check |

### Run the Go server
```bash
cd go-server
go run main.go
```

Then open `http://localhost:9090` — the frontend is **served by Go** and connects live.

---

## 🐍 Python — AI Intelligence Layer
Represented in the threat detection AI cards. In production, Python ML models would plug into the `/api/scan` endpoint.

## ⚙️ C++ — Foundation Substrate
Represented via the cryptographic primitive layer (AES-256, SHA-256) in the Rust `sha2` crate, which itself is a Rust binding over battle-tested C++ crypto.

---

## 🚀 Quick Start

```bash
# Terminal 1 — Start Go Server (serves frontend + live APIs)
cd go-server && go run main.go

# Terminal 2 — Run Rust simulation
cd rust-core && cargo run

# Then open: http://localhost:9090
```

---

## 🌐 Tech Stack

| Language | Role | Status |
|----------|------|--------|
| 🦀 **Rust** | Threat engine, wall blocks, guardian logic | **DOMINANT** |
| ☁️ **Go** | HTTP server, goroutines, SSE streams, APIs | **DOMINANT** |
| 🐍 Python | AI/ML anomaly detection layer | Supporting |
| ⚙️ C++ | Crypto primitives foundation | Supporting |
| 🌐 HTML/CSS/JS | Frontend visualization | UI layer |

---

## 👥 Contributors

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Sneha72893">
        <img src="https://github.com/Sneha72893.png" width="100px;" alt="Sneha72893"/><br />
        <sub><b>Sneha72893</b></sub>
      </a><br />
      🛡️ Creator &amp; Maintainer<br/>
      🦀 Rust Core · ☁️ Go Server · 🌐 Frontend
    </td>
  </tr>
</table>

---

> Made with ❤️ by [Sneha72893](https://github.com/Sneha72893) — *"Building fortresses, one goroutine at a time."*
