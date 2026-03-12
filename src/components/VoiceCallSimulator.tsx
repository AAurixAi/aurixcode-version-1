import { useState, useEffect, useRef, useCallback } from "react";
import { Phone, PhoneOff, Mic, MicOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

function WaveformBars({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-[3px] h-8">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className={`w-[3px] rounded-full transition-all duration-150 ${active ? "bg-primary" : "bg-muted"}`}
          style={{
            height: active ? `${12 + Math.sin(Date.now() / 200 + i) * 12 + Math.random() * 8}px` : "4px",
            animationDelay: `${i * 50}ms`,
          }}
        />
      ))}
    </div>
  );
}

export function VoiceCallSimulator() {
  const [status, setStatus] = useState<"idle" | "ringing" | "active" | "ended">("idle");
  const [messages, setMessages] = useState<{ role: "agent" | "caller"; text: string }[]>([]);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speaking, setSpeaking] = useState<"agent" | "caller" | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const waveformRef = useRef<ReturnType<typeof setInterval>>();
  const [, forceUpdate] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedModel, setSelectedModel] = useState("openrouter/free");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("en-IN");
  const [indianVoices, setIndianVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [confirmBeforeSend, setConfirmBeforeSend] = useState(true);
  const [pendingTranscript, setPendingTranscript] = useState("");
  const [pendingConfidence, setPendingConfidence] = useState(0);
  const [temperature, setTemperature] = useState(0.2);

  const cleanup = useCallback(() => {
    clearInterval(timerRef.current);
    clearInterval(waveformRef.current);
    try {
      recognitionRef.current?.stop?.();
    } catch {
      void 0;
    }
  }, []);

  const speak = useCallback((text: string) => {
    if (!voiceEnabled) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = selectedLanguage;
      const v = voices.find((vv) => vv.name === selectedVoiceName);
      if (v) {
        u.voice = v;
      }
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      void 0;
    }
  }, [voiceEnabled, voices, selectedVoiceName, selectedLanguage]);

  const sendToAgent = useCallback(
    async (userText: string) => {
      setMessages((prev) => [...prev, { role: "caller", text: userText }]);
      setSpeaking("agent");
      try {
        let systemPrompt = "";
        switch (selectedLanguage) {
          case 'hi-IN':
            systemPrompt = "आप एक हिंदी बोलने वाले AI सहायक हैं। कृपया सभी उत्तर हिंदी में दें।";
            break;
          case 'ta-IN':
            systemPrompt = "நீங்கள் தமிழ் பேசும் AI உதவியாளர். தயவுசெய்து அனைத்து பதில்களையும் தமிழில் வழங்கவும்.";
            break;
          case 'te-IN':
            systemPrompt = "మీరు తెలుగు మాట్లాడే AI సహాయకుడు. దయచేసి అన్ని సమాధానాలను తెలుగులో ఇవ్వండి.";
            break;
          case 'mr-IN':
            systemPrompt = "तुम्ही मराठी बोलणारे AI सहाय्यक आहात. कृपया सर्व उत्तरे मराठीत द्या.";
            break;
          case 'gu-IN':
            systemPrompt = "તમે ગુજરાતી બોલતા AI સહાયક છો. કૃપા કરીને તમામ જવાબો ગુજરાતીમાં આપો.";
            break;
          case 'kn-IN':
            systemPrompt = "ನೀವು ಕನ್ನಡ ಮಾತನಾಡುವ AI ಸಹಾಯಕರು. ದಯವಿಟ್ಟು ಎಲ್ಲಾ ಉತ್ತರಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ನೀಡಿ.";
            break;
          case 'ml-IN':
            systemPrompt = "നിങ്ങൾ മലയാളം സംസാരിക്കുന്ന AI സഹായിയാണ്. ദയവായി എല്ലാ ഉത്തരങ്ങളും മലയാളത്തിൽ നൽകുക.";
            break;
          case 'bn-IN':
            systemPrompt = "আপনি একজন বাংলা ভাষী AI সহকারী। অনুগ্রহ করে সমস্ত উত্তর বাংলায় দিন।";
            break;
          case 'pa-IN':
            systemPrompt = "ਤੁਸੀਂ ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲੇ AI ਸਹਾਇਕ ਹੋ। ਕਿਰਪਾ ਕਰਕੇ ਸਾਰੇ ਜਵਾਬ ਪੰਜਾਬੀ ਵਿੱਚ ਦਿਓ।";
            break;
          default:
            systemPrompt = "You are a helpful AI assistant.";
        }

        const resp = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [
              { role: "system", text: systemPrompt },
              ...messages, 
              { role: "caller", text: userText }
            ],
            model: selectedModel,
            temperature,
            language: selectedLanguage,
          }),
        });
        const json = await resp.json();
        const text = json?.text || "I couldn't process that.";
        setMessages((prev) => [...prev, { role: "agent", text }]);
        setSpeaking(null);
        speak(text);
      } catch {
        let errorMsg = "There was an issue reaching the assistant.";
        switch (selectedLanguage) {
          case 'hi-IN':
            errorMsg = "सहायक तक पहुंचने में समस्या आई।";
            break;
          case 'ta-IN':
            errorMsg = "உதவியாளரை அடைய சிக்கல் ஏற்பட்டது.";
            break;
          case 'te-IN':
            errorMsg = "సహాయకుడిని చేరుకోవడంలో సమస్య ఏర్పడింది.";
            break;
          case 'mr-IN':
            errorMsg = "सहाय्यकाला पोहोचण्यात समस्या आली.";
            break;
          case 'gu-IN':
            errorMsg = "સહાયકને પહોંચવામાં સમસ્યા આવી.";
            break;
          case 'kn-IN':
            errorMsg = "ಸಹಾಯಕರನ್ನು ತಲುಪುವಲ್ಲಿ ಸಮಸ್ಯೆ ಉಂಟಾಯಿತು.";
            break;
          case 'ml-IN':
            errorMsg = "സഹായിയെ reaching ചെയ്യുന്നതിൽ പ്രശ്നം ഉണ്ടായി.";
            break;
          case 'bn-IN':
            errorMsg = "সহায়ককে পৌঁছানোর সমস্যা হয়েছে।";
            break;
          case 'pa-IN':
            errorMsg = "ਸਹਾਇਕ ਤੱਕ ਪਹੁੰਚਣ ਵਿੱਚ ਸਮੱਸਿਆ ਆਈ।";
            break;
        }
        setMessages((prev) => [
          ...prev,
          { role: "agent", text: errorMsg },
        ]);
        setSpeaking(null);
      }
    },
    [messages, speak, selectedModel, temperature, selectedLanguage],
  );

  const startCall = () => {
    setStatus("ringing");
    setMessages([]);
    setElapsed(0);
    setMuted(false);

      setTimeout(() => {
        setStatus("active");
        timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
        waveformRef.current = setInterval(() => forceUpdate((n) => n + 1), 150);

        let welcome = "Hi, this is your AI voice agent. How can I help today?";

        switch (selectedLanguage) {
          case 'hi-IN':
            welcome = "नमस्ते, मैं आपका AI वॉयस एजेंट हूं। मैं आज आपकी कैसे मदद कर सकता हूं?";
            break;
          case 'ta-IN':
            welcome = "வணக்கம், நான் உங்கள் AI குரல் முகவர். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?";
            break;
          case 'te-IN':
            welcome = "నమస్తే, నేను మీ AI వాయిస్ ఏజెంట్‌ను. నేను ఈ రోజు మీకు ఎలా సహాయపడగలను?";
            break;
          case 'mr-IN':
            welcome = "नमस्कार, मी तुमचा AI व्हॉइस एजेंट आहे. मी आज तुम्हाला कसे मदत करू शकतो?";
            break;
          case 'gu-IN':
            welcome = "નમસ્તે, હું તમારો AI વોઇસ એજન્ટ છું. હું આજે તમારી મદદ કેવી રીતે કરી શકું?";
            break;
          case 'kn-IN':
            welcome = "ನಮಸ್ಕಾರ, ನಾನು ನಿಮ್ಮ AI ಧ್ವನಿ ಏಜೆಂಟ್ ಆಗಿದ್ದೇನೆ. ನಾನು ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?";
            break;
          case 'ml-IN':
            welcome = "നമസ്കാരം, ഞാൻ നിങ്ങളുടെ AI വോയ്‌സ് ഏജന്റാണ്. ഇന്ന് ഞാൻ നിങ്ങൾക്ക് എങ്ങനെ സഹായിക്കാം?";
            break;
          case 'bn-IN':
            welcome = "নমস্কার, আমি আপনার AI ভয়েস এজেন্ট। আজ আমি আপনাকে কিভাবে সাহায্য করতে পারি?";
            break;
          case 'pa-IN':
            welcome = "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਮੈਂ ਤੁਹਾਡਾ AI ਵੌਇਸ ਏਜੰਟ ਹਾਂ। ਮੈਂ ਤੁਹਾਡੀ ਅੱਜ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?";
            break;
        }

        setMessages((prev) => [...prev, { role: "agent", text: welcome }]);
        speak(welcome);
      }, 2000);
  };

  const endCall = () => {
    setStatus("ended");
    setSpeaking(null);
    cleanup();
  };

  const toggleMic = () => {
    const getCtor = (): (new () => SpeechRecognition) | null => {
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognition;
        webkitSpeechRecognition?: new () => SpeechRecognition;
      };
      return w.SpeechRecognition || w.webkitSpeechRecognition || null;
    };
    if (muted) {
      setMuted(false);
    } else {
      setMuted(true);
    }
    if (!listening) {
      const SR = getCtor();
      if (!SR) {
        return;
      }
      const recog = new SR();
      recog.continuous = false;
      recog.interimResults = false;
      recog.lang = selectedLanguage;
      recog.onstart = () => {
        setListening(true);
        setSpeaking("caller");
      };
      recog.onresult = (e: SpeechRecognitionEvent) => {
        const t = e.results?.[0]?.[0]?.transcript || "";
        const c = e.results?.[0]?.[0]?.confidence ?? 1;
        setSpeaking(null);
        setListening(false);
        if (!t.trim()) return;
        if (confirmBeforeSend || c < 0.85) {
          setPendingTranscript(t.trim());
          setPendingConfidence(c);
        } else {
          sendToAgent(t.trim());
        }
      };
      recog.onerror = () => {
        setSpeaking(null);
        setListening(false);
      };
      recog.onend = () => {
        setSpeaking(null);
        setListening(false);
      };
      recognitionRef.current = recog;
      try {
        recog.start();
      } catch {
        void 0;
      }
    } else {
      try {
        recognitionRef.current?.stop?.();
      } catch {
        void 0;
      }
      setListening(false);
      setSpeaking(null);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => () => cleanup(), [cleanup]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  useEffect(() => {
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);

      const indianVoices = list.filter((voice) =>
        voice.lang.startsWith("hi-") ||
        voice.lang.startsWith("en-IN") ||
        voice.lang.startsWith("ta-") ||
        voice.lang.startsWith("te-") ||
        voice.lang.startsWith("mr-") ||
        voice.lang.startsWith("gu-") ||
        voice.lang.startsWith("kn-") ||
        voice.lang.startsWith("ml-") ||
        voice.lang.startsWith("bn-") ||
        voice.lang.startsWith("pa-"),
      );
      setIndianVoices(indianVoices);

      if (!selectedVoiceName && list.length) {
        const prefer = indianVoices.find((vv) =>
          /female|woman|Google हिन्दी|Google தமிழ்|Google తెలుగు/i.test(vv.name),
        ) || indianVoices[0] || list.find((vv) =>
          /female|woman|zira|sara|lucy|UK English Female/i.test(vv.name),
        ) || list[0];
        setSelectedVoiceName(prefer?.name || "");
      }
    };
    load();
    try {
      window.speechSynthesis.onvoiceschanged = load;
    } catch {
      void 0;
    }
  }, [selectedVoiceName]);

  useEffect(() => {
    if (!voices.length) return;
    const normalizedLang = selectedLanguage.toLowerCase();
    const byLang = voices.filter((v) => v.lang?.toLowerCase().startsWith(normalizedLang));
    if (!byLang.length) return;
    const hints: Record<string, string[]> = {
      "ta-in": ["tamil", "தமிழ்", "ta", "india"],
      "hi-in": ["hindi", "हिन्दी", "हिंदी", "india"],
      "te-in": ["telugu", "తెలుగు", "te", "india"],
      "mr-in": ["marathi", "मराठी", "mr", "india"],
      "gu-in": ["gujarati", "ગુજરાતી", "gu", "india"],
      "kn-in": ["kannada", "ಕನ್ನಡ", "kn", "india"],
      "ml-in": ["malayalam", "മലയാളം", "ml", "india"],
      "bn-in": ["bengali", "বাংলা", "bn", "india"],
      "pa-in": ["punjabi", "ਪੰਜਾਬੀ", "pa", "india"],
      "en-in": ["india", "en-in", "english"],
    };
    const keywords = hints[normalizedLang] || [normalizedLang];
    const match = byLang.find((v) =>
      keywords.some((k) => v.name.toLowerCase().includes(k.toLowerCase())),
    );
    const nextName = match?.name || byLang[0]?.name;
    if (nextName && nextName !== selectedVoiceName) {
      setSelectedVoiceName(nextName);
    }
  }, [selectedLanguage, voices, selectedVoiceName]);

  const hasTamilVoice = voices.some((v) => v.lang?.toLowerCase().startsWith("ta"));
  const currentVoice = voices.find((vv) => vv.name === selectedVoiceName);
  const testVoice = useCallback(() => {
    if (selectedLanguage === "ta-IN") {
      speak("வணக்கம்! இது ஒரு சோதனை குரல்.");
    } else if (selectedLanguage === "hi-IN") {
      speak("नमस्ते! यह एक परीक्षण आवाज़ है।");
    } else {
      speak("Hello! This is a test voice.");
    }
  }, [selectedLanguage, speak]);

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <div className="px-5 py-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${status === "active" ? "bg-success animate-pulse-glow" : status === "ringing" ? "bg-warning animate-pulse" : "bg-muted-foreground"}`} />
          <h3 className="text-sm font-medium text-foreground">Live Call Simulator</h3>
        </div>
        {status === "active" && (
          <span className="text-xs text-muted-foreground font-mono">{formatTime(elapsed)}</span>
        )}
      </div>

      <div className="p-5 space-y-4">
        {status === "idle" && (
          <div className="text-center py-6 space-y-3">
            <div className="mx-auto h-14 w-14 rounded-full bg-secondary flex items-center justify-center">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-foreground font-medium">Try a Demo Call</p>
              <p className="text-xs text-muted-foreground mt-1">Experience how your AI agent handles a live conversation</p>
            </div>
            <Button onClick={startCall} className="gradient-accent text-primary-foreground">
              <Phone className="mr-2 h-4 w-4" /> Start Demo Call
            </Button>
          </div>
        )}

        {status === "ringing" && (
          <div className="text-center py-6 space-y-3">
            <div className="mx-auto h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <p className="text-sm text-foreground font-medium">Connecting to AI Agent...</p>
            <p className="text-xs text-muted-foreground">
              {selectedLanguage === 'hi-IN' && 'विक्रय बॉट • हिंदी'}
              {selectedLanguage === 'ta-IN' && 'விற்பனை போட் • தமிழ்'}
              {selectedLanguage === 'te-IN' && 'అమ్మకాల బాట్ • తెలుగు'}
              {selectedLanguage === 'mr-IN' && 'विक्री बॉट • मराठी'}
              {selectedLanguage === 'gu-IN' && 'વેચાણ બોટ • ગુજરાતી'}
              {selectedLanguage === 'kn-IN' && 'ಮಾರಾಟ ಬಾಟ್ • ಕನ್ನಡ'}
              {selectedLanguage === 'ml-IN' && 'വിൽപ്പന ബോട്ട് • മലയാളം'}
              {selectedLanguage === 'bn-IN' && 'বিক্রয় বট • বাংলা'}
              {selectedLanguage === 'pa-IN' && 'ਵਿਕਰੀ ਬੋਟ • ਪੰਜਾਬੀ'}
              {selectedLanguage === 'en-IN' && 'Sales Bot • Indian English'}
              {!selectedLanguage.startsWith('hi-') && !selectedLanguage.startsWith('ta-') && !selectedLanguage.startsWith('te-') && !selectedLanguage.startsWith('mr-') && !selectedLanguage.startsWith('gu-') && !selectedLanguage.startsWith('kn-') && !selectedLanguage.startsWith('ml-') && !selectedLanguage.startsWith('bn-') && !selectedLanguage.startsWith('pa-') && selectedLanguage !== 'en-IN' && 'Sales Bot • Nova Voice'}
            </p>
          </div>
        )}

        {(status === "active" || status === "ended") && (
          <>
            <div className="flex justify-center">
              <WaveformBars active={status === "active" && speaking !== null} />
            </div>

            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "caller" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    msg.role === "agent"
                      ? "bg-secondary text-foreground"
                      : "bg-primary/15 text-foreground"
                  }`}>
                    <span className="block text-[10px] text-muted-foreground mb-0.5 font-medium">
                      {msg.role === "agent" ? "🤖 AI Agent" : "👤 Caller"}
                    </span>
                    {msg.text}
                  </div>
                </div>
              ))}
              {speaking && (
                <div className={`flex ${speaking === "caller" ? "justify-end" : "justify-start"}`}>
                  <div className="bg-secondary/50 rounded-lg px-3 py-2 text-xs text-muted-foreground">
                    <span className="inline-flex gap-1">
                      <span className="animate-bounce" style={{ animationDelay: "0ms" }}>●</span>
                      <span className="animate-bounce" style={{ animationDelay: "150ms" }}>●</span>
                      <span className="animate-bounce" style={{ animationDelay: "300ms" }}>●</span>
                    </span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {status === "active" && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-full"
                  onClick={toggleMic}
                >
                  {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button
                  size="icon"
                  className="h-12 w-12 rounded-full bg-destructive hover:bg-destructive/90"
                  onClick={endCall}
                >
                  <PhoneOff className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className={`h-10 w-10 rounded-full ${voiceEnabled ? "" : "opacity-50"}`}
                  onClick={() => setVoiceEnabled((v) => !v)}
                >
                  <Volume2 className="h-4 w-4" />
                </Button>
              </div>
            )}

            {status === "active" && (
              <div className="grid gap-2 sm:grid-cols-2 pt-2">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Language</p>
                  <Select value={selectedLanguage} onValueChange={(v) => setSelectedLanguage(v)}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-IN">🇮🇳 English (India)</SelectItem>
                      <SelectItem value="hi-IN">🇮🇳 Hindi (हिन्दी)</SelectItem>
                      <SelectItem value="ta-IN">🇮🇳 Tamil (தமிழ்)</SelectItem>
                      <SelectItem value="te-IN">🇮🇳 Telugu (తెలుగు)</SelectItem>
                      <SelectItem value="mr-IN">🇮🇳 Marathi (मराठी)</SelectItem>
                      <SelectItem value="gu-IN">🇮🇳 Gujarati (ગુજરાતી)</SelectItem>
                      <SelectItem value="kn-IN">🇮🇳 Kannada (ಕನ್ನಡ)</SelectItem>
                      <SelectItem value="ml-IN">🇮🇳 Malayalam (മലയാളം)</SelectItem>
                      <SelectItem value="bn-IN">🇮🇳 Bengali (বাংলা)</SelectItem>
                      <SelectItem value="pa-IN">🇮🇳 Punjabi (ਪੰਜਾਬੀ)</SelectItem>
                      <SelectItem value="en-US">🇺🇸 English (US)</SelectItem>
                      <SelectItem value="en-GB">🇬🇧 English (UK)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Model</p>
                  <Select value={selectedModel} onValueChange={(v) => setSelectedModel(v)}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openrouter/free">openrouter/free</SelectItem>
                      <SelectItem value="openrouter/auto">openrouter/auto</SelectItem>
                      <SelectItem value="arcee-ai/trinity-large-preview:free">arcee-ai/trinity-large-preview:free</SelectItem>
                      <SelectItem value="stepfun/step-3.5-flash:free">stepfun/step-3.5-flash:free</SelectItem>
                      <SelectItem value="qwen/qwen3-235b-a22b-thinking:free">qwen/qwen3-235b-a22b-thinking:free</SelectItem>
                      <SelectItem value="nvidia/nemotron-3-nano-30b-a3b:free">nvidia/nemotron-3-nano-30b-a3b:free</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Voice</p>
                  <Select value={selectedVoiceName} onValueChange={(v) => setSelectedVoiceName(v)}>
                    <SelectTrigger className="h-9">
                      <SelectValue placeholder="Select voice" />
                    </SelectTrigger>
                    <SelectContent>
                      {indianVoices.length > 0 && (
                        <>
                          <div className="px-2 py-1 text-xs text-muted-foreground">🇮🇳 Indian Voices</div>
                          {indianVoices.map((v) => (
                            <SelectItem key={v.name} value={v.name}>{v.name}</SelectItem>
                          ))}
                          <div className="px-2 py-1 text-xs text-muted-foreground">🌍 Other Voices</div>
                        </>
                      )}
                      {voices.filter(v => !indianVoices.includes(v)).map((v) => (
                        <SelectItem key={v.name} value={v.name}>{v.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedLanguage === "ta-IN" && !hasTamilVoice && (
                    <p className="text-xs text-muted-foreground">
                      Tamil voice not found on this device. Install Tamil (India) voice in Windows Speech settings.
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-muted-foreground">
                      {currentVoice ? `Current: ${currentVoice.name} (${currentVoice.lang})` : "No voice selected"}
                    </span>
                    <Button variant="outline" size="sm" className="h-7 px-2" onClick={testVoice} disabled={!voiceEnabled}>
                      Test Voice
                    </Button>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Temperature</p>
                  <div className="flex items-center gap-2">
                    <Slider value={[Math.round(temperature * 100)]} onValueChange={(vals) => setTemperature((vals[0] ?? 20) / 100)} min={0} max={100} step={5} />
                    <span className="text-xs text-muted-foreground w-8 text-right">{temperature.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {status === "active" && (
              <div className="flex items-center gap-2 pt-2">
                <input
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message"
                />
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    if (input.trim()) {
                      const t = input.trim();
                      setInput("");
                      sendToAgent(t);
                    }
                  }}
                >
                  Send
                </Button>
              </div>
            )}

            {status === "active" && pendingTranscript && (
              <div className="flex items-center gap-2 pt-2">
                <div className="flex-1 rounded-md border bg-secondary/50 px-3 py-2 text-xs">
                  <div className="text-[10px] text-muted-foreground mb-1">Recognized speech {Math.round(pendingConfidence * 100)}%</div>
                  <div className="text-foreground">{pendingTranscript}</div>
                </div>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    const t = pendingTranscript;
                    setPendingTranscript("");
                    sendToAgent(t);
                  }}
                >
                  Confirm
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPendingTranscript("");
                  }}
                >
                  Retry
                </Button>
              </div>
            )}

            {status === "ended" && (
              <div className="text-center pt-2 space-y-2">
                <p className="text-xs text-muted-foreground">Call ended · {formatTime(elapsed)}</p>
                <Button variant="outline" size="sm" onClick={startCall}>
                  <Phone className="mr-2 h-3 w-3" /> Try Again
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
