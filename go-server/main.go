// ============================================================
//  ☁️  DIGITAL FORTRESS — Go Cloud Server
//      Concurrent HTTP server + real-time threat stream
//      Built with goroutines, channels, and Go's cloud power
// ============================================================

package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"os"
	"os/signal"
	"sync"
	"sync/atomic"
	"syscall"
	"time"
)

// ────────────────────────────────────────────────────────────
//  Data Types
// ────────────────────────────────────────────────────────────

// ThreatEvent represents a single detected threat.
type ThreatEvent struct {
	ID          string    `json:"id"`
	Kind        string    `json:"kind"`
	Severity    string    `json:"severity"`
	SourceIP    string    `json:"source_ip"`
	BlockedBy   string    `json:"blocked_by"`
	Blocked     bool      `json:"blocked"`
	DetectedAt  time.Time `json:"detected_at"`
}

// FortressStatus holds the current state of the fortress.
type FortressStatus struct {
	Uptime         string  `json:"uptime"`
	ThreatsBlocked uint64  `json:"threats_blocked"`
	ThreatsPending uint64  `json:"threats_pending"`
	ActiveGuards   int     `json:"active_guardians"`
	ShieldIntegrity float64 `json:"shield_integrity"`
	RustBlocks     int     `json:"rust_blocks"`
	GoGoroutines   int     `json:"go_goroutines"`
	PythonModels   int     `json:"python_models"`
	CppPrimitives  int     `json:"cpp_primitives"`
	Timestamp      time.Time `json:"timestamp"`
}

// Guardian represents an AI patrol guardian.
type Guardian struct {
	mu             sync.Mutex
	Name           string
	Zone           string
	ThreatsBlocked uint64
	Energy         float64
	Active         bool
}

func (g *Guardian) Intercept(t *ThreatEvent) bool {
	g.mu.Lock()
	defer g.mu.Unlock()
	if !g.Active || g.Energy < 10 {
		return false
	}
	t.Blocked   = true
	t.BlockedBy = g.Name
	g.ThreatsBlocked++
	g.Energy -= rand.Float64()*5 + 3
	if g.Energy <= 0 {
		g.Energy = 0
		g.Active = false
	}
	return true
}

func (g *Guardian) Recharge() {
	g.mu.Lock()
	defer g.mu.Unlock()
	g.Energy = min(g.Energy+rand.Float64()*20+10, 100)
	g.Active = true
}

// ────────────────────────────────────────────────────────────
//  Fortress Engine — runs on goroutines
// ────────────────────────────────────────────────────────────

var (
	threatKinds = []string{
		"SQL Injection", "XSS Payload", "DDoS Flood",
		"Buffer Overflow", "Zero-Day Exploit", "MITM Attack",
		"Brute Force", "Ransomware Probe", "Rootkit", "Crypto Miner",
	}
	severities   = []string{"LOW", "MEDIUM", "HIGH", "CRITICAL"}
	guardianNames = []string{
		"GUARDIAN-ALPHA", "GUARDIAN-BETA", "GUARDIAN-GAMMA",
	}
	guardianZones = []string{"Outer", "Mid", "Core"}
)

type FortressEngine struct {
	guardians      []*Guardian
	threatChan     chan *ThreatEvent
	logChan        chan *ThreatEvent
	blockedTotal   atomic.Uint64
	pendingTotal   atomic.Uint64
	shieldInteg    float64
	shieldMu       sync.RWMutex
	startTime      time.Time
	subscribers    map[chan *ThreatEvent]struct{}
	subMu          sync.Mutex
}

func NewFortressEngine() *FortressEngine {
	gs := make([]*Guardian, len(guardianNames))
	for i, name := range guardianNames {
		gs[i] = &Guardian{
			Name:   name,
			Zone:   guardianZones[i],
			Energy: 100,
			Active: true,
		}
	}
	return &FortressEngine{
		guardians:   gs,
		threatChan:  make(chan *ThreatEvent, 256),
		logChan:     make(chan *ThreatEvent, 512),
		shieldInteg: 97.5,
		startTime:   time.Now(),
		subscribers: make(map[chan *ThreatEvent]struct{}),
	}
}

// spawnThreat generates a random incoming threat.
func (fe *FortressEngine) spawnThreat() *ThreatEvent {
	ip := fmt.Sprintf("%d.%d.%d.%d",
		rand.Intn(223)+1, rand.Intn(255),
		rand.Intn(255), rand.Intn(254)+1)
	return &ThreatEvent{
		ID:         fmt.Sprintf("THR-%06d", rand.Intn(999999)),
		Kind:       threatKinds[rand.Intn(len(threatKinds))],
		Severity:   severities[rand.Intn(len(severities))],
		SourceIP:   ip,
		Blocked:    false,
		DetectedAt: time.Now(),
	}
}

// ThreatSpawner — goroutine: generates threats at random intervals.
func (fe *FortressEngine) ThreatSpawner(ctx context.Context) {
	log.Println("☁️  [Go] ThreatSpawner goroutine started")
	ticker := time.NewTicker(time.Duration(rand.Intn(1500)+800) * time.Millisecond)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			log.Println("☁️  [Go] ThreatSpawner goroutine stopped")
			return
		case <-ticker.C:
			threat := fe.spawnThreat()
			fe.pendingTotal.Add(1)
			fe.threatChan <- threat
			ticker.Reset(time.Duration(rand.Intn(1500)+800) * time.Millisecond)
		}
	}
}

// ThreatInterceptor — goroutine: reads from threatChan and dispatches guardians.
func (fe *FortressEngine) ThreatInterceptor(ctx context.Context) {
	log.Println("☁️  [Go] ThreatInterceptor goroutine started")
	for {
		select {
		case <-ctx.Done():
			log.Println("☁️  [Go] ThreatInterceptor goroutine stopped")
			return
		case threat := <-fe.threatChan:
			// Try each guardian in order
			intercepted := false
			for _, g := range fe.guardians {
				if g.Intercept(threat) {
					intercepted = true
					break
				}
			}
			if intercepted {
				fe.blockedTotal.Add(1)
				// Slightly improve shield
				fe.shieldMu.Lock()
				fe.shieldInteg = min(fe.shieldInteg+0.01, 100)
				fe.shieldMu.Unlock()
			} else {
				// All guardians depleted — shield takes damage
				fe.shieldMu.Lock()
				fe.shieldInteg = max(fe.shieldInteg-rand.Float64()*2, 0)
				fe.shieldMu.Unlock()
				threat.BlockedBy = "BREACHED"
			}
			fe.pendingTotal.Add(^uint64(0)) // decrement
			fe.logChan <- threat
		}
	}
}

// GuardianRecharger — goroutine: periodically recharges depleted guardians.
func (fe *FortressEngine) GuardianRecharger(ctx context.Context) {
	log.Println("☁️  [Go] GuardianRecharger goroutine started")
	ticker := time.NewTicker(8 * time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			for _, g := range fe.guardians {
				if g.Energy < 40 {
					g.Recharge()
					log.Printf("⚡  [Go] Recharged %s → %.0f%%\n", g.Name, g.Energy)
				}
			}
		}
	}
}

// EventBroadcaster — goroutine: fans out threat log to all SSE subscribers.
func (fe *FortressEngine) EventBroadcaster(ctx context.Context) {
	log.Println("☁️  [Go] EventBroadcaster goroutine started")
	for {
		select {
		case <-ctx.Done():
			return
		case event := <-fe.logChan:
			fe.subMu.Lock()
			for ch := range fe.subscribers {
				select {
				case ch <- event:
				default:
					// Slow subscriber — drop
				}
			}
			fe.subMu.Unlock()
		}
	}
}

// subscribe / unsubscribe for SSE
func (fe *FortressEngine) subscribe() chan *ThreatEvent {
	ch := make(chan *ThreatEvent, 64)
	fe.subMu.Lock()
	fe.subscribers[ch] = struct{}{}
	fe.subMu.Unlock()
	return ch
}
func (fe *FortressEngine) unsubscribe(ch chan *ThreatEvent) {
	fe.subMu.Lock()
	delete(fe.subscribers, ch)
	fe.subMu.Unlock()
	close(ch)
}

// status returns a current fortress snapshot.
func (fe *FortressEngine) status() FortressStatus {
	fe.shieldMu.RLock()
	integ := fe.shieldInteg
	fe.shieldMu.RUnlock()

	activeGuards := 0
	for _, g := range fe.guardians {
		if g.Active {
			activeGuards++
		}
	}

	uptime := time.Since(fe.startTime).Round(time.Second).String()
	return FortressStatus{
		Uptime:          uptime,
		ThreatsBlocked:  fe.blockedTotal.Load(),
		ThreatsPending:  fe.pendingTotal.Load(),
		ActiveGuards:    activeGuards,
		ShieldIntegrity: integ,
		RustBlocks:      128,
		GoGoroutines:    5 + len(fe.subscribers),
		PythonModels:    3,
		CppPrimitives:   16,
		Timestamp:       time.Now(),
	}
}

// ────────────────────────────────────────────────────────────
//  HTTP Handlers
// ────────────────────────────────────────────────────────────

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func jsonResp(w http.ResponseWriter, v any, code int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

// GET /api/status — fortress snapshot
func (fe *FortressEngine) handleStatus(w http.ResponseWriter, _ *http.Request) {
	jsonResp(w, fe.status(), http.StatusOK)
}

// GET /api/guardians — list all guardians
func (fe *FortressEngine) handleGuardians(w http.ResponseWriter, _ *http.Request) {
	type GuardianView struct {
		Name    string  `json:"name"`
		Zone    string  `json:"zone"`
		Energy  float64 `json:"energy"`
		Blocked uint64  `json:"threats_blocked"`
		Active  bool    `json:"active"`
	}
	views := make([]GuardianView, len(fe.guardians))
	for i, g := range fe.guardians {
		g.mu.Lock()
		views[i] = GuardianView{g.Name, g.Zone, g.Energy, g.ThreatsBlocked, g.Active}
		g.mu.Unlock()
	}
	jsonResp(w, views, http.StatusOK)
}

// POST /api/scan — scan a payload for threats
func (fe *FortressEngine) handleScan(w http.ResponseWriter, r *http.Request) {
	var req struct {
		SourceIP string `json:"source_ip"`
		Payload  string `json:"payload"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		jsonResp(w, map[string]string{"error": "invalid request"}, http.StatusBadRequest)
		return
	}

	threat := &ThreatEvent{
		ID:         fmt.Sprintf("SCAN-%d", time.Now().UnixNano()),
		Kind:       "Manual Scan",
		Severity:   "MEDIUM",
		SourceIP:   req.SourceIP,
		DetectedAt: time.Now(),
	}

	// Check payload for common signatures
	suspicious := false
	sigs := []string{"select", "drop", "script", "onerror", "sudo", "/etc/passwd", "union"}
	payload := req.Payload
	for _, sig := range sigs {
		for i := 0; i+len(sig) <= len(payload); i++ {
			match := true
			for j, c := range sig {
				pc := payload[i+j]
				lc := byte(c)
				if pc >= 'A' && pc <= 'Z' {
					pc += 32
				}
				if pc != lc {
					match = false
					break
				}
			}
			if match {
				suspicious = true
				threat.Kind = "Pattern Match — " + sig
				threat.Severity = "HIGH"
				break
			}
		}
		if suspicious {
			break
		}
	}

	threat.Blocked = suspicious
	if suspicious {
		threat.BlockedBy = "Go-Scanner"
		fe.blockedTotal.Add(1)
		fe.logChan <- threat
	}

	jsonResp(w, threat, http.StatusOK)
}

// GET /api/events — Server-Sent Events stream (one goroutine per subscriber)
func (fe *FortressEngine) handleEvents(w http.ResponseWriter, r *http.Request) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "SSE not supported", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	ch := fe.subscribe()
	defer fe.unsubscribe(ch)

	log.Printf("☁️  [Go] SSE subscriber connected — %s\n", r.RemoteAddr)

	for {
		select {
		case <-r.Context().Done():
			log.Printf("☁️  [Go] SSE subscriber disconnected — %s\n", r.RemoteAddr)
			return
		case event, ok := <-ch:
			if !ok {
				return
			}
			data, _ := json.Marshal(event)
			fmt.Fprintf(w, "data: %s\n\n", data)
			flusher.Flush()
		}
	}
}

// ────────────────────────────────────────────────────────────
//  main — wires everything together
// ────────────────────────────────────────────────────────────

func main() {
	fmt.Println()
	fmt.Println("  ☁️   DIGITAL FORTRESS — Go Cloud Server")
	fmt.Println("  ════════════════════════════════════════")
	fmt.Println("  Goroutines: ThreatSpawner | Interceptor | Recharger | Broadcaster")
	fmt.Println()

	engine := NewFortressEngine()
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	// ── Start all background goroutines ──────────────────────
	go engine.ThreatSpawner(ctx)
	go engine.ThreatInterceptor(ctx)
	go engine.GuardianRecharger(ctx)
	go engine.EventBroadcaster(ctx)

	// ── Status ticker — print live stats every 5 s ───────────
	go func() {
		ticker := time.NewTicker(5 * time.Second)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				s := engine.status()
				fmt.Printf("  [%s] Uptime: %s | Blocked: %d | Shield: %.1f%% | Goroutines active\n",
					time.Now().Format("15:04:05"), s.Uptime, s.ThreatsBlocked, s.ShieldIntegrity)
			}
		}
	}()

	// ── HTTP Routes ───────────────────────────────────────────
	mux := http.NewServeMux()

	// Serve the frontend from the parent directory
	mux.Handle("/", http.FileServer(http.Dir("..")))

	// API endpoints
	mux.HandleFunc("/api/status",    engine.handleStatus)
	mux.HandleFunc("/api/guardians", engine.handleGuardians)
	mux.HandleFunc("/api/scan",      engine.handleScan)
	mux.HandleFunc("/api/events",    engine.handleEvents)

	// Health check
	mux.HandleFunc("/health", func(w http.ResponseWriter, _ *http.Request) {
		jsonResp(w, map[string]string{"status": "ok", "language": "Go", "fortress": "holding"}, 200)
	})

	handler := corsMiddleware(mux)
	server  := &http.Server{
		Addr:         ":9090",
		Handler:      handler,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 0,            // 0 = no timeout (SSE streams)
		IdleTimeout:  60 * time.Second,
	}

	// ── Graceful shutdown ─────────────────────────────────────
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		<-quit
		fmt.Println("\n  ⚠️  Shutdown signal received — draining goroutines...")
		cancel()
		shutCtx, shutCancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer shutCancel()
		if err := server.Shutdown(shutCtx); err != nil {
			log.Fatalf("Server shutdown error: %v", err)
		}
	}()

	port := ":9090"
	fmt.Printf("  🌐  Listening on http://localhost%s\n", port)
	fmt.Printf("  📡  API: /api/status  /api/guardians  /api/scan  /api/events\n")
	fmt.Printf("  🛡️  Frontend: http://localhost%s/\n", port)
	fmt.Println()

	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Server error: %v", err)
	}

	fmt.Println("  ✅  Fortress shut down cleanly — all goroutines stopped")
}

// ── helpers (Go 1.21+) ────────────────────────────────────────
func min(a, b float64) float64 {
	if a < b { return a }
	return b
}
func max(a, b float64) float64 {
	if a > b { return a }
	return b
}
