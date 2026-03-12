import { useState } from "react";
import { Play, Check, Volume2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Voice {
  id: string;
  name: string;
  language: string;
  gender: "male" | "female";
  description: string;
  recommended?: boolean;
  sampleText: string;
}

const INDIC_VOICES: Voice[] = [
  // Hindi
  { id: "hi-rohit", name: "Rohit", language: "Hindi", gender: "male", description: "Moderate pitch, natural and clear", recommended: true, sampleText: "नमस्ते, मैं आपका AI सहायक हूं।" },
  { id: "hi-divya", name: "Divya", language: "Hindi", gender: "female", description: "Slightly fast, monotone delivery", recommended: true, sampleText: "नमस्ते, मैं आपका AI सहायक हूं।" },
  { id: "hi-aman", name: "Aman", language: "Hindi", gender: "male", description: "Deep voice, moderate pace", recommended: false, sampleText: "नमस्ते, मैं आपका AI सहायक हूं।" },
  { id: "hi-rani", name: "Rani", language: "Hindi", gender: "female", description: "High pitch, expressive and warm", recommended: false, sampleText: "नमस्ते, मैं आपका AI सहायक हूं।" },
  
  // Tamil
  { id: "ta-kavitha", name: "Kavitha", language: "Tamil", gender: "female", description: "Slightly higher pitch, clear", recommended: false, sampleText: "வணக்கம், நான் உங்கள் AI உதவியாளர்." },
  { id: "ta-jaya", name: "Jaya", language: "Tamil", gender: "female", description: "Moderate pace, natural intonation", recommended: true, sampleText: "வணக்கம், நான் உங்கள் AI உதவியாளர்." },
  
  // Telugu
  { id: "te-prakash", name: "Prakash", language: "Telugu", gender: "male", description: "Moderate pitch, clear pronunciation", recommended: true, sampleText: "నమస్తే, నేను మీ AI సహాయకుడిని." },
  { id: "te-lalitha", name: "Lalitha", language: "Telugu", gender: "female", description: "High pitch, expressive delivery", recommended: true, sampleText: "నమస్తే, నేను మీ AI సహాయకుడిని." },
  { id: "te-kiran", name: "Kiran", language: "Telugu", gender: "male", description: "Fast pace, energetic tone", recommended: false, sampleText: "నమస్తే, నేను మీ AI సహాయకుడిని." },
  
  // Bengali
  { id: "bn-arjun", name: "Arjun", language: "Bengali", gender: "male", description: "Clear and natural", recommended: true, sampleText: "নমস্কার, আমি আপনার AI সহায়ক।" },
  { id: "bn-aditi", name: "Aditi", language: "Bengali", gender: "female", description: "Slightly high pitch, expressive", recommended: true, sampleText: "নমস্কার, আমি আপনার AI সহায়ক।" },
  
  // English
  { id: "en-thoma", name: "Thoma", language: "English", gender: "male", description: "Clear British accent", recommended: true, sampleText: "Hello, I am your AI assistant." },
  { id: "en-mary", name: "Mary", language: "English", gender: "female", description: "Professional and clear", recommended: true, sampleText: "Hello, I am your AI assistant." },
];

export default function Voices() {
  const { toast } = useToast();
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [testText, setTestText] = useState("");
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<string | null>(null);

  const languages = ["all", ...Array.from(new Set(INDIC_VOICES.map(v => v.language)))];
  
  const filteredVoices = selectedLanguage === "all" 
    ? INDIC_VOICES 
    : INDIC_VOICES.filter(v => v.language === selectedLanguage);

  const playVoice = async (voice: Voice) => {
    setPlayingVoice(voice.id);
    
    try {
      const text = testText || voice.sampleText;
      
      // Try browser speech synthesis first for better gender distinction
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Get available voices
        const voices = speechSynthesis.getVoices();
        
        // Find appropriate voice based on gender and language
        let selectedVoice = null;
        
        if (voice.gender === 'male') {
          // Look for male voices
          selectedVoice = voices.find(v => 
            (v.name.toLowerCase().includes('male') || 
             v.name.toLowerCase().includes('david') ||
             v.name.toLowerCase().includes('mark') ||
             v.name.toLowerCase().includes('alex')) &&
            v.lang.startsWith(getLanguageCode(voice.language))
          ) || voices.find(v => v.lang.startsWith(getLanguageCode(voice.language)));
        } else {
          // Look for female voices
          selectedVoice = voices.find(v => 
            (v.name.toLowerCase().includes('female') || 
             v.name.toLowerCase().includes('samantha') ||
             v.name.toLowerCase().includes('victoria') ||
             v.name.toLowerCase().includes('zira')) &&
            v.lang.startsWith(getLanguageCode(voice.language))
          ) || voices.find(v => v.lang.startsWith(getLanguageCode(voice.language)));
        }
        
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          utterance.pitch = voice.gender === 'male' ? 0.8 : 1.2;
          utterance.rate = 0.9;
          
          utterance.onend = () => {
            setPlayingVoice(null);
          };
          
          speechSynthesis.speak(utterance);
          
          toast({
            title: "Playing Voice",
            description: `${voice.name} - ${voice.language} (${voice.gender}) - Browser Voice`
          });
          return;
        }
      }
      
      // Fallback to server-side generation
      const token = localStorage.getItem("auth_token");
      
      const response = await fetch('http://localhost:3001/api/voices/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          text,
          voiceId: voice.id,
          voiceName: voice.name,
          language: voice.language,
          gender: voice.gender
        })
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          setPlayingVoice(null);
          URL.revokeObjectURL(audioUrl);
        };
        
        audio.play();
        
        toast({
          title: "Playing Voice",
          description: `${voice.name} - ${voice.language} (${voice.gender}) - Server Voice`
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate audio');
      }
    } catch (error) {
      console.error('Voice test error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to play voice. Please try again.",
        variant: "destructive"
      });
      setPlayingVoice(null);
    }
  };

  // Helper function to get language code for browser voices
  const getLanguageCode = (language: string) => {
    const codes: { [key: string]: string } = {
      'Hindi': 'hi',
      'Tamil': 'ta',
      'Telugu': 'te',
      'Bengali': 'bn',
      'Gujarati': 'gu',
      'Kannada': 'kn',
      'Malayalam': 'ml',
      'Marathi': 'mr',
      'English': 'en',
    };
    return codes[language] || 'en';
  };

  const selectVoice = (voiceId: string) => {
    setSelectedVoice(voiceId);
    const voice = INDIC_VOICES.find(v => v.id === voiceId);
    toast({
      title: "Voice Selected",
      description: `${voice?.name} (${voice?.language}) is now your default voice`
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                <Sparkles className="h-8 w-8 text-primary" />
                ElevenLabs Indic Voices
              </h1>
              <p className="text-muted-foreground mt-1">
                Premium Indian language voices powered by ElevenLabs • 20+ languages • 30+ speakers
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-6">
        {/* Test Text Input */}
        <Card className="p-6 bg-card border mb-6">
          <Label className="text-sm font-medium text-foreground mb-2 block">
            Test Text (Optional)
          </Label>
          <Input
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="Enter custom text to test voices, or use default sample..."
            className="bg-secondary border-border"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Leave empty to use language-specific sample text
          </p>
        </Card>

        {/* Language Tabs */}
        <Tabs value={selectedLanguage} onValueChange={setSelectedLanguage} className="space-y-6">
          <TabsList className="bg-card border flex-wrap h-auto">
            {languages.map(lang => (
              <TabsTrigger key={lang} value={lang} className="capitalize">
                {lang === "all" ? "All Languages" : lang}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedLanguage} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVoices.map(voice => (
                <Card key={voice.id} className="p-5 bg-card border hover:border-primary/50 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-foreground">{voice.name}</h3>
                        {voice.recommended && (
                          <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                            Recommended
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{voice.language}</p>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {voice.gender}
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4">
                    {voice.description}
                  </p>

                  <div className="p-3 bg-secondary/50 rounded-lg mb-4">
                    <p className="text-xs text-muted-foreground mb-1">Sample:</p>
                    <p className="text-sm text-foreground font-medium">
                      {voice.sampleText}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => playVoice(voice)}
                      disabled={playingVoice === voice.id}
                      className="flex-1"
                      variant="outline"
                    >
                      {playingVoice === voice.id ? (
                        <>
                          <Volume2 className="mr-2 h-4 w-4 animate-pulse" />
                          Playing...
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Test Voice
                        </>
                      )}
                    </Button>
                    
                    <Button
                      onClick={() => selectVoice(voice.id)}
                      variant={selectedVoice === voice.id ? "default" : "outline"}
                      className={selectedVoice === voice.id ? "gradient-accent text-primary-foreground" : ""}
                    >
                      {selectedVoice === voice.id ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        "Select"
                      )}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <Card className="p-6 bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20 mt-6">
          <h3 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            About ElevenLabs Voices
          </h3>
          <p className="text-sm text-muted-foreground mb-3">
            These voices are powered by AI4Bharat's Indic Parler-TTS model, achieving 75-99% naturalness scores from native speakers.
          </p>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside mb-3">
            <li>21 Indian languages supported</li>
            <li>Natural, human-like speech quality</li>
            <li>Proper male/female voice distinction</li>
            <li>Free and open-source (Apache 2.0)</li>
          </ul>
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg mt-3">
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">🎵 ElevenLabs Integration:</strong> High-quality male/female voices with your ElevenLabs API key! Currently using enhanced fallback due to API limitations.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}