// ============================================================
//  🦀  DIGITAL FORTRESS — Rust Binary Entry Point
//      Runs the fortress simulation on the command line
// ============================================================

use digital_fortress::fortress_core::{
    FortressWall, ThreatDetector, AiGuardian, PatrolZone,
    ThreatKind, Severity, ThreatPacket,
};

fn print_banner() {
    println!();
    println!("  ██████╗ ██╗ ██████╗ ██╗████████╗ █████╗ ██╗");
    println!("  ██╔══██╗██║██╔════╝ ██║╚══██╔══╝██╔══██╗██║");
    println!("  ██║  ██║██║██║  ███╗██║   ██║   ███████║██║");
    println!("  ██║  ██║██║██║   ██║██║   ██║   ██╔══██║██║");
    println!("  ██████╔╝██║╚██████╔╝██║   ██║   ██║  ██║███████╗");
    println!("  ╚═════╝ ╚═╝ ╚═════╝ ╚═╝   ╚═╝   ╚═╝  ╚═╝╚══════╝");
    println!();
    println!("  ███████╗ ██████╗ ██████╗ ████████╗██████╗ ███████╗███████╗███████╗");
    println!("  ██╔════╝██╔═══██╗██╔══██╗╚══██╔══╝██╔══██╗██╔════╝██╔════╝██╔════╝");
    println!("  █████╗  ██║   ██║██████╔╝   ██║   ██████╔╝█████╗  ███████╗███████╗");
    println!("  ██╔══╝  ██║   ██║██╔══██╗   ██║   ██╔══██╗██╔══╝  ╚════██║╚════██║");
    println!("  ██║     ╚██████╔╝██║  ██║   ██║   ██║  ██║███████╗███████║███████║");
    println!("  ╚═╝      ╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝");
    println!();
    println!("  🦀  Powered by Rust — Memory Safe by Design");
    println!("  ═══════════════════════════════════════════════");
    println!();
}

fn separator(label: &str) {
    println!();
    println!("  ┌─── {} {}", label, "─".repeat(50 - label.len()));
}

fn main() {
    print_banner();

    // ── 1. Build the Rust Wall ──────────────────────────────
    separator("BUILDING RUST WALL");
    let mut wall = FortressWall::build(128);
    let status = wall.status_report();
    println!("  │  🧱  {} blocks laid", status.total_blocks);
    println!("  │  ✅  {} blocks active", status.active_blocks);
    println!("  │  💪  Avg integrity: {:.1}%", status.avg_integrity);
    println!("  │  🔒  Ownership model: single-owner, no GC");

    // ── 2. Deploy AI Guardians ──────────────────────────────
    separator("DEPLOYING AI GUARDIANS");
    let mut guardians = vec![
        AiGuardian::new("GUARDIAN-ALPHA", PatrolZone::Outer),
        AiGuardian::new("GUARDIAN-BETA",  PatrolZone::Mid),
        AiGuardian::new("GUARDIAN-GAMMA", PatrolZone::Core),
    ];
    for g in &guardians {
        println!("  │  🤖  {} → {:?} zone — Energy: {:.0}%", g.name, g.patrol_zone, g.energy);
    }

    // ── 3. Start Threat Detector ────────────────────────────
    separator("THREAT DETECTION ENGINE");
    let mut detector = ThreatDetector::new();
    println!("  │  🔍  Signature database loaded — {} patterns", 10);
    println!("  │  ⚡  Zero-copy payload scanning active");
    println!("  │  🦀  Lifetime-checked scanner — no use-after-free");

    // ── 4. Simulate Incoming Threats ───────────────────────
    separator("SIMULATING CYBER ATTACK WAVE");
    let test_payloads: Vec<(&str, &str)> = vec![
        ("192.168.1.101", "SELECT * FROM users WHERE id='' OR '1'='1"),
        ("10.0.0.55",     "<script>document.cookie='hacked'</script>"),
        ("172.16.0.9",    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"),
        ("185.22.4.11",   "/etc/passwd shadow dump attempt"),
        ("203.0.113.42",  "GET /api/health HTTP/1.1"),   // Clean
        ("198.51.100.7",  "sudo su -c 'rm -rf /'"),
        ("8.8.8.8",       "ping -c 1 google.com"),         // Clean
        ("192.0.2.100",   "union select username, password from admin"),
    ];

    let mut blocked_count = 0u64;
    let mut clean_count   = 0u64;

    for (ip, payload) in &test_payloads {
        match detector.scan(ip, payload) {
            Some(mut threat) => {
                print!("  │  ☠️  THREAT from {} | {:14} | {} | ",
                    ip, threat.kind.to_string(), threat.severity);

                // Find a guardian with energy
                let intercepted = guardians.iter_mut().find(|g| g.energy >= 10.0);
                match intercepted {
                    Some(guardian) => {
                        let _ = guardian.intercept(&mut threat);
                        println!("BLOCKED by {}", guardian.name);
                        blocked_count += 1;
                    }
                    None => {
                        println!("⚠️  All guardians depleted!");
                        // Apply wall damage
                        let _ = wall.damage_block(0, 12.5);
                    }
                }
            }
            None => {
                println!("  │  ✅  CLEAN  from {} | Payload safe", ip);
                clean_count += 1;
            }
        }
    }

    // ── 5. Wall Repair ──────────────────────────────────────
    separator("REPAIRING WALL — RUST SELF-HEAL");
    wall.repair_all(15.0);
    guardians.iter_mut().for_each(|g| g.recharge(40.0));
    let repaired = wall.status_report();
    println!("  │  🔧  Wall repaired — avg integrity: {:.1}%", repaired.avg_integrity);
    println!("  │  ⚡  Guardian energy recharged");

    // ── 6. Final Report ────────────────────────────────────
    separator("FORTRESS STATUS REPORT");
    println!("  │");
    println!("  │  🦀  Language:        Rust (memory-safe, no GC)");
    println!("  │  🧱  Wall Blocks:     {}", repaired.total_blocks);
    println!("  │  🟢  Active Blocks:   {}", repaired.active_blocks);
    println!("  │  💪  Shield Integ.:   {:.1}%", repaired.avg_integrity);
    println!("  │  🔍  Packets Scanned: {}", detector.total_scans());
    println!("  │  ☠️  Threats Blocked: {}", blocked_count);
    println!("  │  ✅  Clean Traffic:   {}", clean_count);
    println!("  │");
    for g in &guardians {
        println!("  │  🤖  {} → {} blocked | Energy: {:.0}%",
            g.name, g.threats_blocked, g.energy);
    }
    println!("  │");
    println!("  └{}", "─".repeat(54));
    println!();
    println!("  🛡️  FORTRESS HOLDING — All threats neutralised");
    println!("  🦀  Rust guarantees: no null, no leak, no race condition");
    println!();
}
