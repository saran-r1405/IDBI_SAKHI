import { createFileRoute } from "@tanstack/react-router";
import { Settings as SettingsIcon, Accessibility, Languages as LangIcon } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { languages, type LanguageCode } from "@/lib/mock-data";
import { useUIStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — Sakhi AI" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { language, accessibility, setLanguage, setAccessibility } = useUIStore();

  return (
    <div>
      <PageHeader title="Settings" description="Personalise your Sakhi experience." icon={SettingsIcon} />

      <div className="space-y-4">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><LangIcon className="size-5" /></div>
            <div className="flex-1">
              <div className="font-semibold">Preferred language</div>
              <div className="text-xs text-muted-foreground">Sakhi will greet and respond in this language.</div>
            </div>
            <Select value={language} onValueChange={(v) => setLanguage(v as LanguageCode)}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>{languages.map((l) => <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Accessibility className="size-5" /></div>
            <div className="flex-1">
              <div className="font-semibold">Accessibility mode</div>
              <div className="text-xs text-muted-foreground">Larger text, generous spacing and bigger tap targets for easier reading.</div>
            </div>
            <Switch checked={accessibility} onCheckedChange={setAccessibility} aria-label="Toggle accessibility" />
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="font-semibold">About</div>
          <div className="mt-2 text-sm text-muted-foreground">
            <b>IDBI Sakhi AI</b> — an avatar-based digital wealth management assistant, built for IDBI Bank customers. Multilingual voice & chat, financial wellness scoring, personalised recommendations and goal planning.
          </div>
        </div>
      </div>
    </div>
  );
}
