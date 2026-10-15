"use client";

import { useState } from "react";
import { MeshSidebar } from "./mesh-sidebar";
import { MeshHeader } from "./mesh-header";
import { UserRole } from "@/types/mesh";

interface MeshShellProps {
  children: React.ReactNode;
}

export function MeshShell({ children }: MeshShellProps) {
  const [role, setRole] = useState<UserRole>("admin");

  return (
    <div className="flex min-h-screen bg-background">
      {/* Primary Sidebar */}
      <MeshSidebar />

      {/* Main Content Area — Generous padding and elegant whitespace */}
      <div className="flex-1 flex flex-col min-w-0 bg-muted/15">
        <MeshHeader currentRole={role} onRoleChange={setRole} />
        <main className="flex-1 p-8 lg:p-10 overflow-y-auto max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
