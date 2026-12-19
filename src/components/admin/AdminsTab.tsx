import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { KeyRound, Loader2, Trash2, UserPlus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { createAdmin, listAdmins, removeAdmin, updateAdminPassword } from "@/lib/admin.functions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { settingsQuery } from "@/lib/site-data";
import { F, TabIntro, UpgradeNotice } from "./shared";

type Task = { kind: "add" } | { kind: "password" | "remove"; id: string; email: string };

export function AdminsTab() {
  const list = useServerFn(listAdmins);
  const { data: admins = [], refetch, isLoading, error } = useQuery({ queryKey: ["admins"], queryFn: () => list() });
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: async () => (await supabase.auth.getUser()).data.user?.id ?? null });
  const { data: settings } = useQuery(settingsQuery);
  const [task, setTask] = useState<Task | null>(null);

  return (
    <div className="space-y-6">
      {settings && settings.layout === undefined && <UpgradeNotice feature="Closing public sign-up" file="upgrade-layout-admin-lock.sql" />}
      <TabIntro title="Admins" action={<Button onClick={() => setTask({ kind: "add" })}><UserPlus className="mr-2 h-4 w-4" />Add admin</Button>}>
        Public sign-up is closed. The only way to become an admin is to be added here by someone who is already one.
      </TabIntro>

      {isLoading && <Loader2 className="animate-spin" />}
      {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
      <Card className="divide-y">
        {admins.map((a) => (
          <div key={a.user_id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-medium"><span className="truncate">{a.email}</span>{a.user_id === me && <Badge variant="secondary">You</Badge>}</p>
              <p className="text-sm text-muted-foreground">Added {new Date(a.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setTask({ kind: "password", id: a.user_id, email: a.email })}><KeyRound className="mr-2 h-4 w-4" />Change password</Button>
            {a.user_id !== me && <Button variant="outline" size="sm" className="text-destructive" onClick={() => setTask({ kind: "remove", id: a.user_id, email: a.email })}><Trash2 className="mr-2 h-4 w-4" />Remove</Button>}
          </div>
        ))}
      </Card>

      {task && <TaskDialog task={task} onClose={() => setTask(null)} onDone={() => { setTask(null); refetch(); }} />}
    </div>
  );
}

/** Every change here asks for your own password first; the server checks it, not just this page. */
function TaskDialog({ task, onClose, onDone }: { task: Task; onClose: () => void; onDone: () => void }) {
  const add = useServerFn(createAdmin);
  const remove = useServerFn(removeAdmin);
  const changePassword = useServerFn(updateAdminPassword);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mine, setMine] = useState("");
  const [busy, setBusy] = useState(false);
  const text = {
    add: { title: "Add an admin", info: "They can sign in straight away with this email and password, and can change everything on your site.", go: "Add admin" },
    password: { title: "Change password", info: task.kind === "add" ? "" : `New password for ${task.email}`, go: "Change password" },
    remove: { title: "Remove admin", info: task.kind === "add" ? "" : `${task.email} will no longer be able to sign in. Your site's content stays as it is.`, go: "Remove admin" },
  }[task.kind];
  const ready = mine && (task.kind === "remove" || password.length >= 8) && (task.kind !== "add" || /^\S+@\S+\.\S+$/.test(email.trim()));

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (task.kind === "add") await add({ data: { email: email.trim(), password, my_password: mine } });
      else if (task.kind === "password") await changePassword({ data: { user_id: task.id, new_password: password, my_password: mine } });
      else await remove({ data: { user_id: task.id, my_password: mine } });
      toast.success({ add: "Admin added", password: "Password changed", remove: "Admin removed" }[task.kind]);
      onDone();
    } catch (err) { toast.error((err as Error).message); setBusy(false); }
  }

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <form onSubmit={run} className="space-y-4">
          <DialogHeader><DialogTitle>{text.title}</DialogTitle><DialogDescription>{text.info}</DialogDescription></DialogHeader>
          {task.kind === "add" && <F label="Their email"><Input type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></F>}
          {task.kind !== "remove" && <F label={task.kind === "add" ? "Their password (8 characters or more)" : "New password (8 characters or more)"}><Input type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></F>}
          <F label="Your own password, to confirm it's you"><Input type="password" autoComplete="current-password" value={mine} onChange={(e) => setMine(e.target.value)} required /></F>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!ready || busy} variant={task.kind === "remove" ? "destructive" : "default"}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{text.go}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
