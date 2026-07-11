import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PhoneCall, ShieldCheck, Clock, Sparkles, TrendingUp, Bell, Users, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { formatINR, languages, type LanguageCode } from "@/lib/mock-data";
import { useUIStore } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/voice-rm")({
  head: () => ({ meta: [{ title: "Voice Relationship Manager — IDBI Sakhi AI" }] }),
  component: VoiceRMPage,
});

type Call = {
  id: string;
  purpose: string;
  status: string;
  scheduled_at: string;
  duration_seconds: number | null;
  sentiment: string | null;
  summary: string | null;
  recommendations: string | null;
  language: string;
};

type Prefs = {
  preferred_channel: string;
  best_contact_time: string;
  response_rate: number;
  engagement_score: number;
};

const scripts: Record<string, Record<LanguageCode, string>> = {
  emi: {
    en: "Hello Rajesh Kumar. I am Sakhi AI calling from IDBI Bank. Your personal loan EMI of ₹8,500 is due in 3 days. Would you like me to show available payment options inside the IDBI app?",
    hi: "नमस्ते राजेश कुमार। मैं IDBI बैंक से सखी AI बोल रही हूँ। आपकी ₹8,500 की EMI 3 दिनों में देय है। क्या मैं IDBI ऐप में भुगतान विकल्प दिखाऊँ?",
    ta: "வணக்கம் ராஜேஷ். நான் IDBI வங்கியில் இருந்து சகி AI. உங்கள் ₹8,500 EMI 3 நாட்களில் செலுத்த வேண்டும்.",
    te: "నమస్కారం రాజేష్. నేను IDBI బ్యాంక్ నుండి సఖి AI. మీ ₹8,500 EMI 3 రోజుల్లో చెల్లించాలి.",
    kn: "ನಮಸ್ಕಾರ ರಾಜೇಶ್. ನಾನು IDBI ಬ್ಯಾಂಕ್‌ನಿಂದ ಸಖಿ AI. ನಿಮ್ಮ ₹8,500 EMI 3 ದಿನಗಳಲ್ಲಿ ಪಾವತಿಸಬೇಕು.",
    ml: "നമസ്കാരം രാജേഷ്. ഞാൻ IDBI ബാങ്കിൽ നിന്ന് സഖി AI. നിങ്ങളുടെ ₹8,500 EMI 3 ദിവസത്തിനുള്ളിൽ അടയ്ക്കണം.",
  },
  fd: {
    en: "Based on your current savings pattern, investing ₹50,000 in a Fixed Deposit at 7.1% for 24 months may generate attractive returns while maintaining low risk. Would you like to explore available FD plans?",
    hi: "आपके बचत पैटर्न के आधार पर, ₹50,000 का 24 महीने का 7.1% FD आकर्षक रिटर्न दे सकता है। क्या आप FD योजनाएँ देखना चाहेंगे?",
    ta: "உங்கள் சேமிப்பு முறையின் அடிப்படையில், ₹50,000 FD 24 மாதங்களுக்கு 7.1% வட்டியில் நல்ல வருமானம் தரும்.",
    te: "మీ పొదుపు నమూనా ఆధారంగా, ₹50,000 FD 24 నెలలకు 7.1% వద్ద మంచి రాబడి ఇస్తుంది.",
    kn: "ನಿಮ್ಮ ಉಳಿತಾಯ ಆಧರಿಸಿ, ₹50,000 FD 24 ತಿಂಗಳಿಗೆ 7.1% ದರದಲ್ಲಿ ಉತ್ತಮ ಆದಾಯ ನೀಡುತ್ತದೆ.",
    ml: "നിങ്ങളുടെ സേവിംഗ്സ് അടിസ്ഥാനത്തിൽ, ₹50,000 FD 24 മാസത്തേക്ക് 7.1% നിരക്കിൽ നല്ല വരുമാനം നൽകും.",
  },
  insurance: {
    en: "Based on your profile, you may benefit from a term insurance policy with ₹1 crore cover at approximately ₹850 per month. Would you like to learn more?",
    hi: "आपकी प्रोफ़ाइल के आधार पर, ₹1 करोड़ का टर्म बीमा लगभग ₹850/माह में उपयुक्त हो सकता है।",
    ta: "உங்கள் சுயவிவரத்தின் அடிப்படையில், ₹1 கோடி டேர்ம் காப்பீடு மாதம் ₹850க்கு பொருத்தமாக இருக்கும்.",
    te: "మీ ప్రొఫైల్ ఆధారంగా, ₹1 కోటి టర్మ్ ఇన్సూరెన్స్ నెలకు ₹850 వద్ద అనుకూలంగా ఉంటుంది.",
    kn: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನ ಆಧಾರದ ಮೇಲೆ, ₹1 ಕೋಟಿ ಟರ್ಮ್ ವಿಮೆ ತಿಂಗಳಿಗೆ ₹850 ವೆಚ್ಚದಲ್ಲಿ ಸೂಕ್ತವಾಗಿದೆ.",
    ml: "നിങ്ങളുടെ പ്രൊഫൈൽ അടിസ്ഥാനത്തിൽ, ₹1 കോടി ടേം ഇൻഷുറൻസ് പ്രതിമാസം ₹850-ന് അനുയോജ്യമാണ്.",
  },
  scheme: {
    en: "Based on your profile, you may be eligible for Atal Pension Yojana, PMJJBY and PMSBY. Would you like details?",
    hi: "आपकी प्रोफ़ाइल के आधार पर, आप अटल पेंशन योजना, PMJJBY और PMSBY के लिए पात्र हो सकते हैं।",
    ta: "நீங்கள் அடல் ஓய்வூதிய திட்டம், PMJJBY மற்றும் PMSBY-க்கு தகுதி பெற்றிருக்கலாம்.",
    te: "మీరు అటల్ పెన్షన్ యోజన, PMJJBY, PMSBY కి అర్హులు కావచ్చు.",
    kn: "ನೀವು ಅಟಲ್ ಪಿಂಚಣಿ ಯೋಜನೆ, PMJJBY ಮತ್ತು PMSBY ಗೆ ಅರ್ಹರಾಗಬಹುದು.",
    ml: "നിങ്ങൾക്ക് അടൽ പെൻഷൻ യോജന, PMJJBY, PMSBY എന്നിവയ്ക്ക് അർഹത ഉണ്ടാകാം.",
  },
};

const stats = [
  { label: "Calls Today", value: 12, icon: PhoneCall, color: "text-primary" },
  { label: "Successful", value: 9, icon: CheckCircle2, color: "text-emerald-600" },
  { label: "Pending Reminders", value: 4, icon: Bell, color: "text-amber-600" },
  { label: "Maturity Alerts", value: 2, icon: Clock, color: "text-sky-600" },
  { label: "Policies Sent", value: 6, icon: Sparkles, color: "text-fuchsia-600" },
  { label: "Engagement", value: "78/100", icon: Users, color: "text-primary" },
];

function VoiceRMPage() {
  const language = useUIStore((s) => s.language);
  const [calls, setCalls] = useState<Call[]>([]);
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState<string | null>(null);

  async function load() {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const [c, p] = await Promise.all([
      supabase.from("voice_calls").select("*").order("scheduled_at", { ascending: false }).limit(20),
      supabase.from("customer_preferences").select("*").eq("user_id", u.user.id).maybeSingle(),
    ]);
    setCalls((c.data as Call[]) ?? []);
    if (p.data) setPrefs(p.data as Prefs);
    else {
      const { data } = await supabase
        .from("customer_preferences")
        .insert({ user_id: u.user.id, preferred_channel: "call", best_contact_time: "10:00-12:00", response_rate: 72, engagement_score: 78 })
        .select()
        .single();
      if (data) setPrefs(data as Prefs);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function placeCall(purpose: keyof typeof scripts, label: string) {
    setPlacing(purpose);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const script = scripts[purpose][language];

    // Speak using browser TTS
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utt = new SpeechSynthesisUtterance(script);
      utt.lang = languages.find((l) => l.code === language)?.bcp47 ?? "en-IN";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utt);
    }

    const { error } = await supabase.from("voice_calls").insert({
      user_id: u.user.id,
      purpose: label,
      status: "completed",
      duration_seconds: 120,
      sentiment: "positive",
      summary: script,
      recommendations: `Follow up on ${label}`,
      next_followup: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      language,
    });
    if (error) toast.error(error.message);
    else toast.success(`Verified IDBI call placed — ${label}`);
    await load();
    setPlacing(null);
  }

  const callTypes = [
    { key: "emi" as const, label: "EMI Reminder", desc: "Personal loan EMI ₹8,500 due in 3 days" },
    { key: "fd" as const, label: "FD Recommendation", desc: "₹50,000 @ 7.1% for 24 months" },
    { key: "insurance" as const, label: "Insurance Recommendation", desc: "Term cover ₹1 Cr @ ₹850/mo" },
    { key: "scheme" as const, label: "Welfare Scheme", desc: "APY / PMJJBY / PMSBY eligibility" },
  ];

  return (
    <div>
      <PageHeader
        title="Voice Relationship Manager"
        description="AI-powered verified bank calls with personalized financial guidance"
        icon={PhoneCall}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-4">
            <s.icon className={`size-5 ${s.color}`} />
            <div className="mt-2 text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Verified caller card */}
      <div className="glass mt-6 rounded-3xl p-6 border-2 border-primary/30">
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid size-14 place-items-center rounded-2xl brand-gradient text-primary-foreground text-2xl font-bold">श</div>
          <div className="flex-1 min-w-[220px]">
            <div className="flex items-center gap-2">
              <div className="font-bold text-lg">IDBI Sakhi AI Relationship Manager</div>
              <Badge className="bg-emerald-600 hover:bg-emerald-600 gap-1"><ShieldCheck className="size-3" />Verified Bank Call</Badge>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>Estimated duration · 2 minutes</span>
              <span>Language · {languages.find((l) => l.code === language)?.label}</span>
              <span>Voice · Whisper (STT) + ElevenLabs (TTS)</span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {callTypes.map((c) => (
            <div key={c.key} className="rounded-2xl border bg-card/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{c.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{c.desc}</div>
                </div>
                <Button size="sm" onClick={() => placeCall(c.key, c.label)} disabled={placing === c.key}>
                  <PhoneCall className="size-4" /> {placing === c.key ? "Calling…" : "Place call"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Engagement */}
      {prefs && (
        <div className="glass mt-6 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="size-5 text-primary" />
            <h2 className="font-bold text-lg">Engagement Score</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Metric label="Score" value={`${prefs.engagement_score}/100`} />
            <Metric label="Preferred Channel" value={prefs.preferred_channel} />
            <Metric label="Best Time" value={prefs.best_contact_time} />
            <Metric label="Response Rate" value={`${prefs.response_rate}%`} />
          </div>
        </div>
      )}

      {/* Call history */}
      <div className="glass mt-6 rounded-3xl p-6">
        <h2 className="font-bold text-lg mb-4">Recent AI Call Summaries</h2>
        {loading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : calls.length === 0 ? (
          <div className="text-sm text-muted-foreground">No calls yet — try placing one above.</div>
        ) : (
          <div className="space-y-3">
            {calls.map((c) => (
              <div key={c.id} className="rounded-2xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold">{c.purpose}</div>
                  <div className="flex items-center gap-2 text-xs">
                    <Badge variant="outline">{c.status}</Badge>
                    {c.sentiment && <Badge className="bg-emerald-600 hover:bg-emerald-600">{c.sentiment}</Badge>}
                    <span className="text-muted-foreground">{new Date(c.scheduled_at).toLocaleString()}</span>
                  </div>
                </div>
                {c.summary && <p className="mt-2 text-sm text-muted-foreground">{c.summary}</p>}
                {c.recommendations && (
                  <div className="mt-2 text-xs"><span className="font-medium">Recommendation:</span> {c.recommendations}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 text-xs text-muted-foreground">
        Portfolio snapshot used for suggestions · Wealth {formatINR(300000)} · Monthly savings {formatINR(15000)}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-secondary/50 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-bold capitalize">{value}</div>
    </div>
  );
}
