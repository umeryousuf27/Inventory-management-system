"use client";

import * as React from "react";
import { toast } from "sonner";
import { Mic, Square, Check, Plus, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { parseVoiceCommand } from "@/lib/voice";
import { CATEGORIES, UNITS, type Category, type Unit } from "@/lib/constants";
import { recordMovement, addItem } from "@/lib/actions";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

type Item = { id: string; name: string; unit: Unit; category: Category; project_id: string | null; project: { id: string; name: string } | null };
type Project = { id: string; name: string };

// Minimal Web Speech API surface (not in TS DOM lib)
type SpeechResultItem = { 0: { transcript: string }; isFinal: boolean };
type SpeechEvent = { results: ArrayLike<SpeechResultItem> };
type SpeechRecognizer = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: (e: SpeechEvent) => void; onerror: () => void; onend: () => void;
  start: () => void; stop: () => void;
};
type SRCtor = new () => SpeechRecognizer;

type SpeechState = "idle" | "listening" | "error" | "unsupported";
type Mode = "move" | "new";

export function VoiceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [items, setItems] = React.useState<Item[]>([]);
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [speech, setSpeech] = React.useState<SpeechState>("idle");
  const [transcript, setTranscript] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const recognitionRef = React.useRef<SpeechRecognizer | null>(null);

  const [mode, setMode] = React.useState<Mode>("move");
  const [type, setType] = React.useState<"in" | "out">("in");
  const [itemId, setItemId] = React.useState<string>("");
  const [qty, setQty] = React.useState<string>("");
  const [notes, setNotes] = React.useState<string>("");
  // new-item fields
  const [newName, setNewName] = React.useState("");
  const [newCategory, setNewCategory] = React.useState<Category>("construction");
  const [newUnit, setNewUnit] = React.useState<Unit>("pieces");
  const [newProject, setNewProject] = React.useState<string>("none");

  // load items + projects when opened
  React.useEffect(() => {
    if (!open) return;
    const supabase = createClient();
    (async () => {
      const [{ data: its }, { data: projs }] = await Promise.all([
        supabase.from("inventory_items").select("id,name,unit,category,project_id, project:projects(id,name)").order("name"),
        supabase.from("projects").select("id,name").order("name"),
      ]);
      setItems((its ?? []) as unknown as Item[]);
      setProjects((projs ?? []) as Project[]);
    })();
  }, [open]);

  // reset on close
  React.useEffect(() => {
    if (open) return;
    stopListening();
    setTranscript(""); setSpeech("idle"); setMode("move");
    setType("in"); setItemId(""); setQty(""); setNotes("");
    setNewName(""); setNewProject("none");
  }, [open]);

  function matchItem(name: string, project: string | null): Item | undefined {
    const n = name.toLowerCase();
    const pool = items.filter((i) => i.name.toLowerCase().includes(n) || n.includes(i.name.toLowerCase()));
    if (project) {
      const p = project.toLowerCase();
      const inProj = pool.find((i) => i.project?.name.toLowerCase().includes(p));
      if (inProj) return inProj;
    }
    return pool[0];
  }

  function applyParse(text: string) {
    const parsed = parseVoiceCommand(text);
    if (parsed.action) setType(parsed.action);
    if (parsed.quantity != null) setQty(String(parsed.quantity));
    if (parsed.item) {
      const match = matchItem(parsed.item, parsed.project);
      if (match) {
        setMode("move");
        setItemId(match.id);
      } else {
        setMode("new");
        setNewName(parsed.item);
        if (parsed.unit) setNewUnit(parsed.unit);
        const proj = parsed.project
          ? projects.find((p) => p.name.toLowerCase().includes(parsed.project!.toLowerCase()))
          : undefined;
        setNewProject(proj?.id ?? "none");
      }
    }
    if (!parsed.ok) toast.message("Didn't catch all of that", { description: "Fill in the rest below." });
  }

  function startListening() {
    const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) { setSpeech("unsupported"); return; }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e: SpeechEvent) => {
      const results = Array.from(e.results);
      const text = results.map((r) => r[0].transcript).join(" ");
      setTranscript(text);
      if (results[results.length - 1]?.isFinal) applyParse(text);
    };
    rec.onerror = () => setSpeech("error");
    rec.onend = () => setSpeech("idle");
    recognitionRef.current = rec;
    setTranscript("");
    setSpeech("listening");
    rec.start();
  }

  function stopListening() {
    try { recognitionRef.current?.stop(); } catch {}
    recognitionRef.current = null;
  }

  async function onSave() {
    const quantity = Number(qty);
    if (!quantity || quantity <= 0) { toast.error("Enter a quantity greater than zero"); return; }
    setSaving(true);
    try {
      if (mode === "move") {
        if (!itemId) { toast.error("Pick an item"); return; }
        const res = await recordMovement({ item_id: itemId, type, quantity, notes: notes || null });
        if (!res.ok) throw new Error(res.error);
        toast.success(`Recorded ${type === "in" ? "+" : "−"}${quantity}`);
      } else {
        if (!newName.trim()) { toast.error("Name the item"); return; }
        const res = await addItem({
          name: newName.trim(), category: newCategory, unit: newUnit,
          project_id: newProject === "none" ? null : newProject,
          quantity, min_threshold: 0, notes: notes || null,
        });
        if (!res.ok) throw new Error(res.error);
        toast.success(`Added ${newName.trim()} (${quantity} ${newUnit})`);
      }
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  const selectedItem = items.find((i) => i.id === itemId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-mono text-sm uppercase tracking-wider">Voice entry</DialogTitle>
          <DialogDescription>
            Say e.g. &ldquo;Add 5 bags cement to Chapal Courtyard 3&rdquo;, then confirm below.
          </DialogDescription>
        </DialogHeader>

        {/* mic */}
        <div className="flex items-center gap-3 rounded-md border border-border bg-background/60 p-3">
          <Button
            type="button"
            size="icon"
            variant={speech === "listening" ? "destructive" : "default"}
            onClick={() => (speech === "listening" ? stopListening() : startListening())}
            aria-label={speech === "listening" ? "Stop" : "Start voice"}
          >
            {speech === "listening" ? <Square className="animate-pulse" /> : <Mic />}
          </Button>
          <div className="min-w-0 flex-1 text-sm">
            {speech === "unsupported" ? (
              <span className="text-muted-foreground">Voice isn&rsquo;t supported in this browser — use the form below.</span>
            ) : speech === "error" ? (
              <span className="text-destructive">Mic error — type it in instead.</span>
            ) : transcript ? (
              <span className="text-foreground">{transcript}</span>
            ) : (
              <span className="text-muted-foreground">{speech === "listening" ? "Listening…" : "Tap the mic and speak."}</span>
            )}
          </div>
        </div>

        {/* confirmation / manual form */}
        <div className="grid gap-3">
          <div className="flex gap-2">
            <Button type="button" size="sm" variant={mode === "move" ? "default" : "outline"} onClick={() => setMode("move")}>Existing item</Button>
            <Button type="button" size="sm" variant={mode === "new" ? "default" : "outline"} onClick={() => setMode("new")}><Plus className="mr-1 h-3.5 w-3.5" />New item</Button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label>Direction</Label>
              <Select value={type} onValueChange={(v) => setType(v as "in" | "out")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">Stock in (+)</SelectItem>
                  <SelectItem value="out">Stock out (−)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Quantity</Label>
              <Input type="number" min={0} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
            </div>
          </div>

          {mode === "move" ? (
            <div className="grid gap-1.5">
              <Label>Item</Label>
              <Select value={itemId} onValueChange={setItemId}>
                <SelectTrigger><SelectValue placeholder="Choose an item" /></SelectTrigger>
                <SelectContent>
                  {items.map((i) => (
                    <SelectItem key={i.id} value={i.id}>
                      {i.name}{i.project ? ` · ${i.project.name}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedItem && (
                <p className="font-mono text-xs text-muted-foreground">
                  {selectedItem.unit} · {selectedItem.project?.name ?? "No project"}
                </p>
              )}
            </div>
          ) : (
            <div className="grid gap-3">
              <div className="grid gap-1.5">
                <Label>Item name</Label>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Cement" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label>Category</Label>
                  <Select value={newCategory} onValueChange={(v) => setNewCategory(v as Category)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label>Unit</Label>
                  <Select value={newUnit} onValueChange={(v) => setNewUnit(v as Unit)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label>Project</Label>
                <Select value={newProject} onValueChange={setNewProject}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No project</SelectItem>
                    {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="grid gap-1.5">
            <Label>Note (optional)</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. delivered by supplier" />
          </div>

          <Button onClick={onSave} disabled={saving} className="mt-1">
            {saving ? <Loader2 className="animate-spin" /> : <Check />}
            {mode === "move" ? "Record movement" : "Add item"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
