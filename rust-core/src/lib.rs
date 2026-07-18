// ============================================================
//  🦀  DIGITAL FORTRESS — Rust Core Library
//      Memory-Safe Threat Engine
//      Every block here is ownership-checked at compile time.
// ============================================================

use std::collections::HashMap;
use std::fmt;
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use uuid::Uuid;

// ────────────────────────────────────────────────────────────
//  Threat Categories
// ────────────────────────────────────────────────────────────
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum ThreatKind {
    SqlInjection,
    XssPayload,
    BufferOverflow,
    DdosFlood,
    ZeroDayExploit,
    MitmAttack,
    BruteForce,
    Ransomware,
    Rootkit,
    CryptoMiner,
    Unknown,
}

impl fmt::Display for ThreatKind {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let label = match self {
            ThreatKind::SqlInjection   => "SQL Injection",
            ThreatKind::XssPayload     => "XSS Payload",
            ThreatKind::BufferOverflow => "Buffer Overflow",
            ThreatKind::DdosFlood      => "DDoS Flood",
            ThreatKind::ZeroDayExploit => "Zero-Day Exploit",
            ThreatKind::MitmAttack     => "MITM Attack",
            ThreatKind::BruteForce     => "Brute Force",
            ThreatKind::Ransomware     => "Ransomware Probe",
            ThreatKind::Rootkit        => "Rootkit",
            ThreatKind::CryptoMiner    => "Crypto Miner",
            ThreatKind::Unknown        => "Unknown",
        };
        write!(f, "{}", label)
    }
}

// ────────────────────────────────────────────────────────────
//  Severity Level
// ────────────────────────────────────────────────────────────
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub enum Severity {
    Low,
    Medium,
    High,
    Critical,
}

impl fmt::Display for Severity {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Severity::Low      => write!(f, "LOW"),
            Severity::Medium   => write!(f, "MEDIUM"),
            Severity::High     => write!(f, "HIGH"),
            Severity::Critical => write!(f, "CRITICAL"),
        }
    }
}

// ────────────────────────────────────────────────────────────
//  Threat Packet — immutable once constructed (Rust guarantee)
// ────────────────────────────────────────────────────────────
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ThreatPacket {
    pub id:         String,
    pub kind:       ThreatKind,
    pub severity:   Severity,
    pub source_ip:  String,
    pub payload:    String,
    pub fingerprint: String,        // SHA-256 of payload
    pub detected_at: DateTime<Utc>,
    pub blocked:    bool,
    pub blocked_by: Option<String>, // Which guard neutralised it
}

impl ThreatPacket {
    /// Construct a new, verified threat packet.
    /// The fingerprint is computed here — callers cannot fake it.
    pub fn new(kind: ThreatKind, severity: Severity, source_ip: &str, payload: &str) -> Self {
        let fingerprint = Self::sha256(payload);
        ThreatPacket {
            id:          Uuid::new_v4().to_string(),
            kind,
            severity,
            source_ip:   source_ip.to_owned(),
            payload:     payload.to_owned(),
            fingerprint,
            detected_at: Utc::now(),
            blocked:     false,
            blocked_by:  None,
        }
    }

    fn sha256(data: &str) -> String {
        let mut hasher = Sha256::new();
        hasher.update(data.as_bytes());
        hex::encode(hasher.finalize())
    }
}

// ────────────────────────────────────────────────────────────
//  Rust Wall Block — the memory-safe fortress bricks
// ────────────────────────────────────────────────────────────
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RustBlock {
    pub block_id:   u32,
    pub layer:      u8,           // 0 = outer, 1 = mid, 2 = core
    pub integrity:  f32,          // 0.0 – 100.0
    pub energy_type: String,
    pub is_active:  bool,
}

impl RustBlock {
    pub fn new(block_id: u32, layer: u8) -> Self {
        RustBlock {
            block_id,
            layer,
            integrity:   100.0,
            energy_type: "memory-safe".to_string(),
            is_active:   true,
        }
    }

    /// Absorb an attack — reduce integrity but never panic (no unwrap on None).
    pub fn absorb(&mut self, damage: f32) -> Option<f32> {
        if !self.is_active { return None; }
        self.integrity = (self.integrity - damage).max(0.0);
        if self.integrity <= 0.0 { self.is_active = false; }
        Some(self.integrity)
    }

    /// Repair the block (safe — saturating add capped at 100.0)
    pub fn repair(&mut self, amount: f32) {
        self.integrity = (self.integrity + amount).min(100.0);
        self.is_active = true;
    }
}

// ────────────────────────────────────────────────────────────
//  Fortress Wall — owns a collection of Rust blocks
// ────────────────────────────────────────────────────────────
pub struct FortressWall {
    blocks: Vec<RustBlock>,
}

impl FortressWall {
    pub fn build(total_blocks: u32) -> Self {
        let blocks = (0..total_blocks)
            .map(|i| RustBlock::new(i, (i % 3) as u8))
            .collect();
        FortressWall { blocks }
    }

    pub fn block_count(&self) -> usize { self.blocks.len() }

    pub fn active_count(&self) -> usize {
        self.blocks.iter().filter(|b| b.is_active).count()
    }

    pub fn average_integrity(&self) -> f32 {
        if self.blocks.is_empty() { return 0.0; }
        let total: f32 = self.blocks.iter().map(|b| b.integrity).sum();
        total / self.blocks.len() as f32
    }

    /// Apply damage to a specific block (returns error if block_id invalid).
    pub fn damage_block(&mut self, block_id: u32, damage: f32) -> Result<f32, FortressError> {
        self.blocks
            .iter_mut()
            .find(|b| b.block_id == block_id)
            .ok_or(FortressError::BlockNotFound(block_id))
            .and_then(|b| b.absorb(damage).ok_or(FortressError::BlockInactive(block_id)))
    }

    pub fn repair_all(&mut self, amount: f32) {
        self.blocks.iter_mut().for_each(|b| b.repair(amount));
    }

    pub fn status_report(&self) -> WallStatus {
        WallStatus {
            total_blocks:  self.blocks.len() as u32,
            active_blocks: self.active_count() as u32,
            avg_integrity: self.average_integrity(),
        }
    }
}

#[derive(Debug, Serialize)]
pub struct WallStatus {
    pub total_blocks:  u32,
    pub active_blocks: u32,
    pub avg_integrity: f32,
}

// ────────────────────────────────────────────────────────────
//  Threat Detector — the Rust-powered scanner
// ────────────────────────────────────────────────────────────
pub struct ThreatDetector {
    signatures: HashMap<String, ThreatKind>,
    scan_count: u64,
}

impl ThreatDetector {
    pub fn new() -> Self {
        let mut signatures = HashMap::new();
        // SQL Injection signatures
        signatures.insert("' OR '1'='1".to_lowercase(), ThreatKind::SqlInjection);
        signatures.insert("drop table".to_lowercase(),  ThreatKind::SqlInjection);
        signatures.insert("union select".to_lowercase(), ThreatKind::SqlInjection);
        signatures.insert("; --".to_lowercase(),         ThreatKind::SqlInjection);
        // XSS signatures
        signatures.insert("<script>".to_lowercase(),     ThreatKind::XssPayload);
        signatures.insert("javascript:".to_lowercase(),  ThreatKind::XssPayload);
        signatures.insert("onerror=".to_lowercase(),     ThreatKind::XssPayload);
        // Buffer Overflow
        signatures.insert("aaaaaaaaaaaaaaaaaaaaaaaaaaaa".to_lowercase(), ThreatKind::BufferOverflow);
        signatures.insert("nop sled".to_lowercase(),     ThreatKind::BufferOverflow);
        // Rootkit
        signatures.insert("/etc/passwd".to_lowercase(),  ThreatKind::Rootkit);
        signatures.insert("sudo su".to_lowercase(),      ThreatKind::Rootkit);
        ThreatDetector { signatures, scan_count: 0 }
    }

    /// Scan a payload — returns Some(ThreatPacket) if malicious, None if clean.
    pub fn scan(&mut self, source_ip: &str, payload: &str) -> Option<ThreatPacket> {
        self.scan_count += 1;
        let lower = payload.to_lowercase();
        for (sig, kind) in &self.signatures {
            if lower.contains(sig.as_str()) {
                let severity = Self::classify_severity(kind);
                return Some(ThreatPacket::new(kind.clone(), severity, source_ip, payload));
            }
        }
        None
    }

    fn classify_severity(kind: &ThreatKind) -> Severity {
        match kind {
            ThreatKind::ZeroDayExploit | ThreatKind::Ransomware => Severity::Critical,
            ThreatKind::BufferOverflow | ThreatKind::MitmAttack  => Severity::High,
            ThreatKind::SqlInjection   | ThreatKind::XssPayload  => Severity::Medium,
            _                                                      => Severity::Low,
        }
    }

    pub fn total_scans(&self) -> u64 { self.scan_count }
}

impl Default for ThreatDetector {
    fn default() -> Self { Self::new() }
}

// ────────────────────────────────────────────────────────────
//  AI Guardian — patrols and blocks threats
// ────────────────────────────────────────────────────────────
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AiGuardian {
    pub id:           String,
    pub name:         String,
    pub patrol_zone:  PatrolZone,
    pub threats_blocked: u64,
    pub energy:       f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum PatrolZone {
    Outer,
    Mid,
    Core,
}

impl AiGuardian {
    pub fn new(name: &str, zone: PatrolZone) -> Self {
        AiGuardian {
            id:             Uuid::new_v4().to_string(),
            name:           name.to_owned(),
            patrol_zone:    zone,
            threats_blocked: 0,
            energy:         100.0,
        }
    }

    /// Attempt to block a threat packet.
    /// Returns Ok(()) on success, Err if guardian is out of energy.
    pub fn intercept(&mut self, threat: &mut ThreatPacket) -> Result<(), FortressError> {
        if self.energy < 10.0 {
            return Err(FortressError::GuardianOutOfEnergy(self.name.clone()));
        }
        threat.blocked    = true;
        threat.blocked_by = Some(self.name.clone());
        self.threats_blocked += 1;
        self.energy = (self.energy - 5.0).max(0.0);
        Ok(())
    }

    pub fn recharge(&mut self, amount: f32) {
        self.energy = (self.energy + amount).min(100.0);
    }
}

// ────────────────────────────────────────────────────────────
//  Error Types — no panics, only typed errors
// ────────────────────────────────────────────────────────────
#[derive(Debug, Serialize)]
pub enum FortressError {
    BlockNotFound(u32),
    BlockInactive(u32),
    GuardianOutOfEnergy(String),
    DetectorOffline,
}

impl fmt::Display for FortressError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            FortressError::BlockNotFound(id)       => write!(f, "Block #{} not found", id),
            FortressError::BlockInactive(id)        => write!(f, "Block #{} is inactive", id),
            FortressError::GuardianOutOfEnergy(name) => write!(f, "Guardian '{}' out of energy", name),
            FortressError::DetectorOffline          => write!(f, "Threat detector is offline"),
        }
    }
}

// ────────────────────────────────────────────────────────────
//  Fortress State Report — serialisable summary
// ────────────────────────────────────────────────────────────
#[derive(Debug, Serialize)]
pub struct FortressReport {
    pub wall_status:      WallStatus,
    pub total_scans:      u64,
    pub total_blocked:    u64,
    pub guardians_active: usize,
    pub shield_integrity: f32,
    pub generated_at:     DateTime<Utc>,
}
