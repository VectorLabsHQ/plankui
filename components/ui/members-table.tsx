"use client";

import * as React from "react";
import { TrashIcon, UserPlusIcon } from "@plankui/icons";
import { cn } from "@/lib/cn";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./alert-dialog";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  /** As you want it shown, such as "2 hours ago". */
  lastActive?: string;
  avatar?: string;
  /** Marks the signed-in person: their role and remove are locked. */
  you?: boolean;
}

export interface MembersTableProps {
  members: Member[];
  /** Roles for the role menu, such as ["Owner", "Admin", "Member"]. */
  roles?: string[];
  onRoleChange?: (id: string, role: string) => void;
  /** Called after the visitor confirms in the dialog. */
  onRemove?: (id: string) => void;
  onInvite?: () => void;
  title?: React.ReactNode;
  className?: string;
}

const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** A team's people in a table: avatar, name, email, role menu and last active, with Invite and a confirmed remove. */
export function MembersTable({ members, roles = ["Owner", "Admin", "Member"], onRoleChange, onRemove, onInvite, title = "Members", className }: MembersTableProps) {
  return (
    <section className={cn("vx-glass grid gap-4 rounded-panel border border-card-border bg-card p-5 text-ink shadow-card", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-0.5">
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted">{members.length} {members.length === 1 ? "person" : "people"}</p>
        </div>
        {onInvite && <Button size="sm" onClick={onInvite}><UserPlusIcon /> Invite</Button>}
      </div>
      {members.length === 0 ? (
        <p className="rounded-input bg-paper-2 px-4 py-6 text-center text-sm text-muted">No one here yet. Invite your first teammate.</p>
      ) : (
        <div className="relative overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead><span className="sr-only">Remove</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <span className="flex min-w-48 items-center gap-3">
                      <Avatar size="sm" src={m.avatar} alt="" fallback={initials(m.name)} />
                      <span className="grid min-w-0">
                        <span className="truncate font-medium">{m.name}{m.you && <span className="font-normal text-muted"> (you)</span>}</span>
                        <span className="truncate text-sm text-muted">{m.email}</span>
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>
                    {onRoleChange && !m.you ? (
                      <Select value={m.role} onValueChange={(r) => onRoleChange(m.id, r)}>
                        <SelectTrigger className="w-32" aria-label={`Role for ${m.name}`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {roles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-sm">{m.role}</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted">{m.lastActive ?? "Never"}</TableCell>
                  <TableCell className="text-right">
                    {onRemove && !m.you && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Remove ${m.name}`}><TrashIcon /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove {m.name}?</AlertDialogTitle>
                            <AlertDialogDescription>They lose access to this team at once. You can invite them again later.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep {m.name.split(" ")[0]}</AlertDialogCancel>
                            <AlertDialogAction destructive onClick={() => onRemove(m.id)}>Remove</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
