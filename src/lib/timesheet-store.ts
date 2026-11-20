"use client";

// MESH OPERATOR TIMESHEET & PUNCH LOG PERSISTENCE STORE
// ISO 13485 traceable labor accounting with cross-tab persistence
// Jayon Surgical Systems MES Enterprise Platform

import { OperatorTimeRecord } from "@/types/mesh";
import { initialOperatorTimeRecords } from "@/lib/mock-data";

const TIMESHEET_STORAGE_KEY = "mesh_timesheet_records_v1";

class TimesheetStoreClass {
  private records: OperatorTimeRecord[] = [];
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const saved = localStorage.getItem(TIMESHEET_STORAGE_KEY);
      if (saved) {
        this.records = JSON.parse(saved);
      } else {
        this.records = [...initialOperatorTimeRecords];
        localStorage.setItem(TIMESHEET_STORAGE_KEY, JSON.stringify(this.records));
      }
    } catch {
      this.records = [...initialOperatorTimeRecords];
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === TIMESHEET_STORAGE_KEY && e.newValue) {
        try {
          this.records = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      }
    });
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(TIMESHEET_STORAGE_KEY, JSON.stringify(this.records));
    } catch (e) {
      console.warn("Storage warning saving timesheet records:", e);
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getRecords(): OperatorTimeRecord[] {
    this.init();
    return this.records;
  }

  public addRecord(record: OperatorTimeRecord): void {
    this.init();
    this.records = [record, ...this.records];
    this.persist();
  }
}

export const TimesheetStore = new TimesheetStoreClass();
