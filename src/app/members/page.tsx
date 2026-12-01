"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { type Role, useSession } from "@/components/auth";
import { PageHeader } from "@/components/page-header";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/firebase";

type Member = { id: string; name: string; email: string; role: Role; createdAt: string };

export default function MembersPage() {
  const { user, role, setRole } = useSession();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (role !== "admin") return;
    apiFetch("/api/members")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setMembers)
      .catch(() => setError(true));
  }, [role]);

  const change = async (member: Member, next: Role) => {
    setMembers((all) => all!.map((m) => (m.id === member.id ? { ...m, role: next } : m)));
    const res = await apiFetch(`/api/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: next }),
    });
    if (!res.ok) {
      setMembers((all) => all!.map((m) => (m.id === member.id ? member : m)));
      toast.error("Couldn't change role.");
    } else if (member.id === user.uid) {
      setRole(next);
    }
  };

  if (role !== "admin") {
    return (
      <>
        <PageHeader title="Members" description="People on your team and what they can do." />
        <p className="text-sm text-muted-foreground">Only admins can manage members.</p>
      </>
    );
  }
  if (error) return <p className="text-sm text-destructive">Couldn&apos;t load members.</p>;

  return (
    <>
      <PageHeader title="Members" description="Everyone who has signed in joins as a member. Admins can change roles." />

      <div className="mb-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <div className="font-medium">Admin</div>
          <p className="text-muted-foreground">
            Sees the whole team&apos;s history and dashboard, chooses the model and data retention, and manages members.
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <div className="font-medium">Member</div>
          <p className="text-muted-foreground">Classifies images with the team&apos;s model and sees only their own history and usage.</p>
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden sm:table-cell">Joined</TableHead>
              <TableHead className="w-32">Role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members
              ? members.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="font-medium">
                        {m.name}
                        {m.id === user.uid && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}
                      </div>
                      <div className="text-xs text-muted-foreground">{m.email}</div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {new Date(m.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                    </TableCell>
                    <TableCell>
                      <Select value={m.role} onValueChange={(value) => change(m, value as Role)}>
                        <SelectTrigger size="sm" className="w-28" aria-label={`Role for ${m.name}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="member">Member</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))
              : [0, 1, 2].map((i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={3}>
                      <Skeleton className="h-9 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
