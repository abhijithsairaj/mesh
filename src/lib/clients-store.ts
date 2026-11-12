"use client";

import { ClientAccount, ClientStatus } from "@/types/mesh-clients";
import { initialClients } from "./clients-mock-data";

const STORAGE_KEY = "mesh_clients_store_v1";

export class ClientsStore {
  private static clients: ClientAccount[] = [];
  private static listeners: Set<() => void> = new Set();
  private static isInitialized = false;

  private static init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.clients = JSON.parse(saved);
          return;
        }
      } catch (e) {
        console.warn("Failed to load clients from localStorage:", e);
      }
    }
    this.clients = [...initialClients];
  }

  private static persist() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.clients));
      } catch (e) {
        console.warn("Storage quota warning saving clients:", e);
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

  public static getClients(): ClientAccount[] {
    this.init();
    return this.clients;
  }

  public static addClient(client: Omit<ClientAccount, "id" | "createdAt">): ClientAccount {
    this.init();
    const newClient: ClientAccount = {
      ...client,
      id: `cli-${Date.now()}`,
      createdAt: new Date().toISOString().substring(0, 10),
    };

    this.clients = [newClient, ...this.clients];
    this.persist();
    return newClient;
  }

  public static updateClientStatus(clientId: string, status: ClientStatus): void {
    this.init();
    this.clients = this.clients.map((c) => (c.id === clientId ? { ...c, status } : c));
    this.persist();
  }

  public static deleteClient(clientId: string): void {
    this.init();
    this.clients = this.clients.filter((c) => c.id !== clientId);
    this.persist();
  }
}
