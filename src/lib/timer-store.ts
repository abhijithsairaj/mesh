"use client";

// MESH UNIFIED SHIFT WORK TIMER STORE
// Cross-Component & Multi-Tab Synchronized Punch Clock

import { TimesheetStore } from "./timesheet-store";

export interface ShiftTimerState {
  elapsedSeconds: number;
  isRunning: boolean;
  currentRuncard: string;
}

const STORAGE_KEY = "mesh_shift_timer_state_v1";
const DEFAULT_SECONDS = 2580; // 43m baseline shift time
const DEFAULT_RUNCARD = "RC-2026-001";

export const DEFAULT_TIMER_STATE: ShiftTimerState = {
  elapsedSeconds: DEFAULT_SECONDS,
  isRunning: true,
  currentRuncard: DEFAULT_RUNCARD,
};

class ShiftTimerStoreClass {
  private state: ShiftTimerState = {
    elapsedSeconds: DEFAULT_SECONDS,
    isRunning: true,
    currentRuncard: DEFAULT_RUNCARD,
  };
  private listeners: Set<() => void> = new Set();
  private tickerInterval: NodeJS.Timeout | null = null;
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.state = {
          elapsedSeconds: typeof parsed.elapsedSeconds === "number" ? parsed.elapsedSeconds : DEFAULT_SECONDS,
          isRunning: typeof parsed.isRunning === "boolean" ? parsed.isRunning : true,
          currentRuncard: parsed.currentRuncard || DEFAULT_RUNCARD,
        };
      }
    } catch {
      // fallback to defaults
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const remote = JSON.parse(e.newValue);
          this.state = { ...this.state, ...remote };
          this.ensureTicker();
          this.notify(false);
        } catch {
          // ignore
        }
      }
    });

    this.ensureTicker();
  }

  private ensureTicker() {
    if (typeof window === "undefined") return;
    if (this.state.isRunning) {
      if (!this.tickerInterval) {
        this.tickerInterval = setInterval(() => {
          this.state.elapsedSeconds += 1;
          this.notify(true);
        }, 1000);
      }
    } else {
      if (this.tickerInterval) {
        clearInterval(this.tickerInterval);
        this.tickerInterval = null;
      }
    }
  }

  private notify(persistState = true) {
    if (persistState && typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        // storage quota fallback
      }
    }
    this.listeners.forEach((fn) => fn());
  }

  public getState(): ShiftTimerState {
    this.init();
    return this.state;
  }

  public getDefaultState(): ShiftTimerState {
    return { ...DEFAULT_TIMER_STATE };
  }

  public subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public toggleTimer(): boolean {
    this.init();
    this.state.isRunning = !this.state.isRunning;
    this.ensureTicker();
    this.notify(true);
    return this.state.isRunning;
  }

  public setTimerRunning(running: boolean) {
    this.init();
    if (this.state.isRunning !== running) {
      this.state.isRunning = running;
      this.ensureTicker();
      this.notify(true);
    }
  }

  public setCurrentRuncard(runcardId: string) {
    this.init();
    this.state.currentRuncard = runcardId;
    this.notify(true);
  }

  public resetTimer() {
    this.init();
    this.state.elapsedSeconds = 0;
    this.notify(true);
  }

  public logSessionToTimesheet(operatorName: string, badgeId: string, stationCode = "VMC-5AX-01"): void {
    this.init();
    if (this.state.elapsedSeconds <= 0) return;
    const hours = Number((this.state.elapsedSeconds / 3600).toFixed(2));
    TimesheetStore.addRecord({
      id: `ts-${Date.now()}`,
      operatorName,
      badgeId,
      stationCode,
      runcardId: this.state.currentRuncard,
      clockIn: new Date(Date.now() - this.state.elapsedSeconds * 1000).toISOString(),
      clockOut: new Date().toISOString(),
      setupHours: 0,
      runHours: hours,
      idleHours: 0,
      totalHours: hours,
      activityType: "run",
    });
    this.state.elapsedSeconds = 0;
    this.state.isRunning = false;
    this.ensureTicker();
    this.notify(true);
  }

  public formatTimer(totalSeconds?: number): string {
    const total = totalSeconds !== undefined ? totalSeconds : this.state.elapsedSeconds;
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
}

export const ShiftTimerStore = new ShiftTimerStoreClass();
