import { createFileRoute } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SakhiAvatar } from "@/components/sakhi-avatar";
import { languages, type LanguageCode } from "@/lib/mock-data";
import { useUIStore } from "@/lib/store";

const bcp47 = (code: LanguageCode) => languages.find((l) => l.code === code)?.bcp47 ?? "en-IN";

export const Route = createFileRoute("/_authenticated/sakhi")({
  head: () => ({ meta: [{ title: "Sakhi AI — Your Wealth Advisor" }] }),
  component: SakhiPage,
});

const greetings: Record<LanguageCode, string> = {
  en: "Hello Rajesh! I'm Sakhi, your personal wealth advisor. Ask me anything about your money.",
  hi: "नमस्ते राजेश! मैं सखी हूँ, आपकी निजी संपत्ति सलाहकार। पैसों के बारे में कुछ भी पूछें।",
  ta: "வணக்கம் ராஜேஷ்! நான் சகி, உங்கள் தனிப்பட்ட செல்வ ஆலோசகர். எதுவும் கேளுங்கள்.",
  te: "నమస్కారం రాజేష్! నేను సఖి, మీ వ్యక్తిగత సంపద సలహాదారు.",
  kn: "ನಮಸ್ಕಾರ ರಾಜೇಶ್! ನಾನು ಸಖಿ, ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಸಂಪತ್ತು ಸಲಹೆಗಾರ್ತಿ.",
  ml: "നമസ്കാരം രാജേഷ്! ഞാൻ സഖി, നിങ്ങളുടെ വ്യക്തിഗത സമ്പത്ത് ഉപദേഷ്ടാവാണ്.",
};

function SakhiPage() {
  const language = useUIStore((s) => s.language);
  const setLanguage = useUIStore((s) => s.setLanguage);
  const [input, setInput] = useState("");
  const [voice, setVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const speaking = status === "streaming";

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  // TTS for last assistant reply
  const lastAssistantId = useRef<string | null>(null);
  useEffect(() => {
    if (!voice || typeof window === "undefined") return;
    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant" || status === "streaming") return;
    if (lastAssistantId.current === last.id) return;
    lastAssistantId.current = last.id;
    const text = last.parts.map((p: any) => (p.type === "text" ? p.text : "")).join(" ");
    if (!text) return;
    const utt = new SpeechSynthesisUtterance(text.slice(0, 500));
    utt.lang = language === "hi" ? "hi-IN" : language === "ta" ? "ta-IN" : language === "te" ? "te-IN" : language === "kn" ? "kn-IN" : "en-IN";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utt);
  }, [messages, status, voice, language]);

  function toggleMic() {
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SR) return alert("Voice input not supported in this browser.");
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = language === "hi" ? "hi-IN" : language === "ta" ? "ta-IN" : language === "te" ? "te-IN" : language === "kn" ? "kn-IN" : "en-IN";
    rec.interimResults = false;
    rec.onresult = (e: any) => setInput(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.start();
    recognitionRef.current = rec;
    setListening(true);
  }

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const t = input.trim();
    if (!t || status === "streaming") return;
    sendMessage({ text: t });
    setInput("");
  }

  const suggestions = [
    "How can I improve my wellness score?",
    "Suggest a good SIP for me",
    "Where am I overspending?",
    "How much should I save for retirement?",
  ];

  return (
    <div className="grid gap-6 md:grid-cols-[320px_1fr]">
      {/* Avatar column */}
      <div className="glass rounded-3xl p-6 flex flex-col items-center">
        <SakhiAvatar speaking={speaking} />
        <div className="mt-4 text-center">
          <div className="text-lg font-bold">Sakhi AI</div>
          <div className="text-xs text-muted-foreground">
            {status === "streaming" ? "Speaking…" : status === "submitted" ? "Thinking…" : "Ready to help"}
          </div>
        </div>
        <div className="mt-6 w-full space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Language</label>
            <Select value={language} onValueChange={(v) => setLanguage(v as LanguageCode)}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {languages.map((l) => <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button variant={voice ? "default" : "outline"} className="w-full" onClick={() => setVoice((v) => !v)}>
            {voice ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            {voice ? "Voice on" : "Voice off"}
          </Button>
        </div>
      </div>

      {/* Chat column */}
      <div className="glass rounded-3xl flex flex-col h-[calc(100dvh-8rem)] md:h-[calc(100dvh-6rem)] overflow-hidden">
        <div ref={listRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-secondary/60 px-4 py-3 max-w-[85%] text-sm">
                {greetings[language]}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage({ text: s })}
                    className="text-left text-xs rounded-xl border border-border/60 bg-card/40 p-3 hover:border-primary/60 hover:bg-primary/5 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          <AnimatePresence>
            {messages.map((m) => {
              const text = m.parts.map((p: any) => (p.type === "text" ? p.text : "")).join("");
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-secondary text-secondary-foreground rounded-tl-sm"
                    }`}
                  >
                    {m.role === "assistant" ? (
                      <div className="prose prose-sm max-w-none prose-p:my-1.5 prose-headings:my-2">
                        <ReactMarkdown>{text}</ReactMarkdown>
                      </div>
                    ) : (
                      text
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {status === "submitted" && (
            <div className="flex gap-1 pl-2">
              <span className="size-2 animate-bounce rounded-full bg-primary" />
              <span className="size-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: "0.15s" }} />
              <span className="size-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: "0.3s" }} />
            </div>
          )}
          {error && <div className="text-xs text-destructive">Error: {error.message}</div>}
        </div>

        <form onSubmit={submit} className="border-t p-3 flex items-end gap-2">
          <Button type="button" variant="ghost" size="icon" onClick={toggleMic} aria-label="Voice input" className={listening ? "text-destructive" : ""}>
            {listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          </Button>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Sakhi in any language…"
            className="min-h-[44px] max-h-32 resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
          />
          <Button type="submit" size="icon" disabled={!input.trim() || status === "streaming"} aria-label="Send">
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
