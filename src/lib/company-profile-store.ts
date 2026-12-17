"use client";

import { useState, useEffect } from "react";
import { Archetype } from "@/types/mesh-terminal";
import { SyncEngine } from "./sync-engine";

export interface CompanyProfile {
  companyName: string;
  facilityUnit: string;
  gstin: string;
  email: string;
  phone: string;
  address: string;
  gs1Prefix: string;
  qualityStandard: string;
  primaryArchetype: Archetype;
  expandedArchetypes: Archetype[];
  configuredAt: string;
  logoUrl?: string;
}

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  companyName: "Mesh Manufacturing Dynamics",
  facilityUnit: "Unit 1: Implants, CNC & Cleanroom",
  gstin: "29AABCJ8891P1ZX",
  email: "operations@meshdynamics.io",
  phone: "+91 80 4123 4567",
  address: "Precision Technology Park, Phase 1, Bangalore 560100",
  gs1Prefix: "8901234",
  qualityStandard: "ISO 13485:2016 & 21 CFR Part 11",
  primaryArchetype: "manufacturing",
  expandedArchetypes: ["manufacturing", "services", "healthcare"],
  configuredAt: "2026-11-25",
};

const STORAGE_KEY = "mesh_company_profile_v1";

type Listener = (profile: CompanyProfile) => void;

class CompanyProfileStoreService {
  private profile: CompanyProfile = DEFAULT_COMPANY_PROFILE;
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.profile = {
          ...DEFAULT_COMPANY_PROFILE,
          ...parsed,
        };
      } else {
        this.profile = { ...DEFAULT_COMPANY_PROFILE };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
      }
    } catch {
      this.profile = { ...DEFAULT_COMPANY_PROFILE };
    }

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            this.profile = { ...DEFAULT_COMPANY_PROFILE, ...JSON.parse(e.newValue) };
            this.notify();
          } catch {
            // ignore
          }
        }
      });
    }
  }

  public getProfile(): CompanyProfile {
    if (typeof window !== "undefined" && !this.initialized) {
      this.init();
    }
    return { ...this.profile };
  }

  public updateProfile(updates: Partial<CompanyProfile>): CompanyProfile {
    if (typeof window !== "undefined" && !this.initialized) {
      this.init();
    }

    this.profile = {
      ...this.profile,
      ...updates,
      configuredAt: new Date().toISOString().split("T")[0],
    };

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
        localStorage.setItem("mesh_company_setup_completed", "true");
        window.dispatchEvent(new CustomEvent("mesh:company-profile-updated", { detail: this.profile }));
      } catch (err) {
        console.error("Failed to save company profile to localStorage:", err);
      }
    }

    SyncEngine.enqueueOrPush("company_profile", "update", this.profile);
    this.notify();
    return { ...this.profile };
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) {
      this.init();
    }
    this.listeners.add(listener);
    listener(this.getProfile());

    const handleCustom = (e: any) => {
      if (e.detail) {
        listener(e.detail);
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("mesh:company-profile-updated", handleCustom);
    }

    return () => {
      this.listeners.delete(listener);
      if (typeof window !== "undefined") {
        window.removeEventListener("mesh:company-profile-updated", handleCustom);
      }
    };
  }

  private notify() {
    const current = this.getProfile();
    this.listeners.forEach((fn) => {
      try {
        fn(current);
      } catch (err) {
        console.error("CompanyProfile listener error:", err);
      }
    });
  }
}

export const CompanyProfileStore = new CompanyProfileStoreService();

export function useCompanyProfile(): CompanyProfile {
  const [profile, setProfile] = useState<CompanyProfile>(() => CompanyProfileStore.getProfile());

  useEffect(() => {
    return CompanyProfileStore.subscribe((updated) => {
      setProfile(updated);
    });
  }, []);

  return profile;
}

