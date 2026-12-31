"use client";

import * as React from "react";
import { toast } from "sonner";
import { Mic, Square, Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isDemo, demoProjects } from "@/lib/demo";
import { parseVoiceCommand } from "@/lib/voice";
import { addUnit } from "@/lib/actions";
import type { Project } from "@/lib/types";
import { UnitFields, emptyUnitForm, toUnitInput, type UnitForm } from "@/components/inventory/unit-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type SpeechState = "idle" | "listening" | "error" | "unsupported";
type SpeechResultItem = { 0: { transcript: string }; isFinal: boolean };
type SpeechEvent = { results: ArrayLike<SpeechResultItem> };
type SpeechRecognizer = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: (e: SpeechEvent) => void; onerror: () => void; onend: () => void;
  start: () => void; stop: () => void;
};
type SRCtor = new () => SpeechRecognizer;

export function VoiceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [speech, setSpeech] = React.useState<SpeechState>("idle");
  const [transcript, setTranscript] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState<UnitForm>(emptyUnitForm);
  const recognitionRef = React.useRef<SpeechRecognizer | null>(null);
  const set = (patch: Partial<UnitForm>) => setForm((f) => ({ ...f, ...patch }));

  React.useEffect(() => {
    if (!open) return;
    if (isDemo) { setProjects(demoProjects.map((p) => ({ ...p }))); return; }
    const supabase = createClient();
    supabase.from("projects").select("*").order("name").then(({ data }) => setProjects((data ?? []) as Project[]));
  }, [open]);

  React.useEffect(() => {
    if (open) return;
    stopListening();
    setTranscript(""); setSpeech("idle"); setForm(emptyUnitForm);
  }, [open]);

  function applyParse(text: string) {
    const p = parseVoiceCommand(text);
    const patch: Partial<UnitForm> = {};
    if (p.type) patch.type = p.type;
    if (p.size) patch.size = p.size;
    if (p.tower) patch.tower = p.tower;
    if (p.floor) patch.floor = p.floor;
    if (p.unit_number) patch.unit_number = p.unit_number;
    if (p.owner_name) patch.owner_name = p.owner_name;
    if (p.owner_phone) patch.owner_phone = p.owner_phone;
    if (p.project) {
      const proj = projects.find((x) => x.name.toLowerCase().includes(p.project!.toLowerCase()));
      if (proj) patch.project = proj.id;
    }
    set(patch);
    if (!p.ok) toast.message("Didn't catch all of that", { description: "Fill in the rest below." });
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
    setSaving(true);
    try {
      const res = await addUnit(toUnitInput(form));
      if (!res.ok) throw new Error(res.error);
      toast.success("Property added");
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Voice entry</DialogTitle>
          <DialogDescription>
            Say e.g. &ldquo;Add a 240 sq.yd house in Metropolis, owner Ali 0300 1234567&rdquo;, then confirm below.
          </DialogDescription>
        </DialogHeader>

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
              <span className="text-muted-foreground">Voice isn&rsquo;t supported here — use the form below.</span>
            ) : speech === "error" ? (
              <span className="text-destructive">Mic error — type it in instead.</span>
            ) : transcript ? (
              <span className="text-foreground">{transcript}</span>
            ) : (
              <span className="text-muted-foreground">{speech === "listening" ? "Listening…" : "Tap the mic and speak."}</span>
            )}
          </div>
        </div>

        <UnitFields value={form} set={set} projects={projects} />

        <Button onClick={onSave} disabled={saving} className="mt-1">
          {saving ? <Loader2 className="animate-spin" /> : <Check />} Add property
        </Button>
      </DialogContent>
    </Dialog>
  );
}
