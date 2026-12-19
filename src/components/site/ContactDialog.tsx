import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Loader2 } from "lucide-react";

const SERVICES = ["Full-Stack Web Development","Blockchain Development","Cybersecurity Consulting","Technical Consulting","Code Review & Auditing","Performance Optimization","Team Training","Other"];

const schema = z.object({
  full_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  company: z.string().trim().max(150).optional(),
  phone: z.string().trim().max(50).optional(),
  subject: z.string().trim().min(1).max(200),
  details: z.string().trim().min(1).max(2000),
  budget: z.string().optional(),
  timeline: z.string().optional(),
});

export function ContactDialog({ open, onOpenChange, initialSubject }: { open: boolean; onOpenChange: (v: boolean) => void; initialSubject?: string }) {
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [budget, setBudget] = useState<string>("");
  const [timeline, setTimeline] = useState<string>("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData(e.currentTarget);
      const raw = Object.fromEntries(fd.entries()) as Record<string, string>;
      const parsed = schema.parse({ ...raw, budget, timeline });
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed, services: selected }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to send");
      toast.success("Message sent! I'll get back to you soon.");
      onOpenChange(false);
      (e.target as HTMLFormElement).reset();
      setSelected([]); setBudget(""); setTimeline("");
    } catch (err) {
      toast.error(err instanceof z.ZodError ? err.issues[0]?.message ?? "Invalid input" : (err as Error).message);
    } finally { setLoading(false); }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl border-line bg-background p-7 sm:p-9">
        <DialogHeader className="text-left">
          <span className="mb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-brand-text">New project</span>
          <DialogTitle className="text-3xl font-medium tracking-[-0.035em] sm:text-4xl">Let's work <em className="font-serif font-normal italic">together</em></DialogTitle>
          <DialogDescription className="text-[15px]">Tell me about your project — I usually reply within a day.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><Label htmlFor="full_name">Full Name *</Label><Input id="full_name" name="full_name" required placeholder="John Doe" /></div>
            <div><Label htmlFor="email">Email Address *</Label><Input id="email" name="email" type="email" required placeholder="john@example.com" /></div>
            <div><Label htmlFor="company">Company/Organization</Label><Input id="company" name="company" placeholder="Acme Corp" /></div>
            <div><Label htmlFor="phone">Phone Number</Label><Input id="phone" name="phone" placeholder="+1 (555) 123-4567" /></div>
          </div>
          <div>
            <Label>Services Needed *</Label>
            <div className="grid sm:grid-cols-2 gap-2 mt-2">
              {SERVICES.map(s => (
                <label key={s} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={selected.includes(s)} onCheckedChange={(v) => setSelected(prev => v ? [...prev, s] : prev.filter(x => x !== s))} />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><Label>Project Budget</Label>
              <Select value={budget} onValueChange={setBudget}><SelectTrigger><SelectValue placeholder="Select budget range" /></SelectTrigger>
                <SelectContent>{["< $1,000","$1,000 - $5,000","$5,000 - $10,000","$10,000 - $25,000","$25,000+"].map(b=><SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Project Timeline</Label>
              <Select value={timeline} onValueChange={setTimeline}><SelectTrigger><SelectValue placeholder="Select timeline" /></SelectTrigger>
                <SelectContent>{["ASAP","1-2 weeks","1 month","2-3 months","3+ months"].map(t=><SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div><Label htmlFor="subject">Subject *</Label><Input id="subject" name="subject" required defaultValue={initialSubject ?? ""} placeholder="E-commerce Website Development" /></div>
          <div><Label htmlFor="details">Project Details *</Label><Textarea id="details" name="details" required rows={5} placeholder="Please provide detailed information about your project..." /></div>
          <Button type="submit" disabled={loading} className="h-12 w-full gap-2 rounded-full border-0 bg-brand text-[15px] font-medium text-brand-ink hover:bg-brand/90" size="lg">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send Message
          </Button>
          <p className="text-xs text-center text-muted-foreground">By submitting this form, you agree to receive email communications about your project inquiry.</p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
