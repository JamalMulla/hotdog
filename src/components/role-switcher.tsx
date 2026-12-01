"use client";

import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { type Role, useSession } from "@/components/auth";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { apiFetch } from "@/lib/firebase";

// Demo only: roles are real and enforced by the API, but anyone can switch their own here to try both.
export function RoleSwitcher() {
  const { role, setRole } = useSession();
  const [pending, setPending] = useState(false);

  const change = async (next: Role) => {
    setPending(true);
    const res = await apiFetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: next }),
    });
    setPending(false);
    if (res.ok) setRole(next);
    else toast.error("Couldn't switch role.");
  };

  return (
    <div className="flex items-center gap-2">
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant="outline" className="gap-1 border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400">
            <FlaskConical /> Demo
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="max-w-64">
          Roles are enforced, but switching your own is a demo shortcut so you can try both. In production an admin
          or your identity provider would grant them.
        </TooltipContent>
      </Tooltip>
      <Select value={role} onValueChange={(value) => change(value as Role)} disabled={pending}>
        <SelectTrigger size="sm" className="w-28" aria-label="Role">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          <SelectItem value="admin">Admin</SelectItem>
          <SelectItem value="member">Member</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
