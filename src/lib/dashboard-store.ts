"use client";

import { DashboardWidgetConfig, DashboardWidgetId, defaultDashboardWidgets } from "@/types/mesh-dashboard";

const STORAGE_KEY = "mesh_user_dashboard_widgets_v1";

export class DashboardStore {
  private static widgets: DashboardWidgetConfig[] = [];
  private static listeners: Set<() => void> = new Set();
  private static isInitialized = false;

  private static init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            this.widgets = JSON.parse(e.newValue);
            this.notify();
          } catch {
            // ignore
          }
        }
      });

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.widgets = JSON.parse(saved);
          return;
        }
      } catch (e) {
        console.warn("Failed to load dashboard widgets from localStorage:", e);
      }
    }
    this.widgets = [...defaultDashboardWidgets];
  }

  private static persist() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.widgets));
      } catch (e) {
        console.warn("Failed to save dashboard widgets:", e);
      }
    }
    this.notify();
  }

  private static notify() {
    this.listeners.forEach((fn) => fn());
  }

  public static subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public static getWidgets(): DashboardWidgetConfig[] {
    this.init();
    return this.widgets;
  }

  public static toggleWidget(id: DashboardWidgetId): void {
    this.init();
    this.widgets = this.widgets.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w));
    this.persist();
  }

  public static setWidgetEnabled(id: DashboardWidgetId, enabled: boolean): void {
    this.init();
    this.widgets = this.widgets.map((w) => (w.id === id ? { ...w, enabled } : w));
    this.persist();
  }

  public static resetToDefault(): void {
    this.init();
    this.widgets = [...defaultDashboardWidgets];
    this.persist();
  }
}
