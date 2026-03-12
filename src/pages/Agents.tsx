import { useState, useEffect } from "react";
import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Bot, Plus, MoreVertical, Pencil, Trash2, Phone, MessageSquare, Settings2, Mic, MicOff, Clock, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

interface Agent {
  id: string;
  name: string;
  voiceModel: string;
  language: string;
  status: string;
  totalCalls: number;
  systemPrompt: string;
  greeting?: string;
  temperature?: number;
  maxTokens?: number;
  userId: string;
  organizationId: string;
  createdAt: string;
}

export default function Agents() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [configureAgent, setConfigureAgent] = useState<Agent | null>(null);
  const [testCallAgent, setTestCallAgent] = useState<Agent | null>(null);
  const [testMessages, setTestMessages] = useState<Array<{role: string, content: string}>>([]);
  const [testInput, setTestInput] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [voiceCallAgent, setVoiceCallAgent] = useState<Agent | null>(null);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [useWhisper, setUseWhisper] = useState(true);
  const [voiceMode, setVoiceMode] = useState<'whisper' | 'browser' | 'deepgram'>('whisper');
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [deepgramSocket, setDeepgramSocket] = useState<WebSocket | null>(null);
  const recognitionRef = React.useRef<any>(null);
  const keepAliveIntervalRef = React.useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  
  // Call duration tracking
  const [callDuration, setCallDuration] = useState(0);
  const [callStartTime, setCallStartTime] = useState<Date | null>(null);
  const callTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  
  // Voice selection states
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceProvider, setVoiceProvider] = useState<'gtts' | 'browser'>('gtts');
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en-IN');

  useEffect(() => {
    fetchAgents();
  }, []);
  
  // Load available browser voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      console.log(`✅ Loaded ${voices.length} voices`);
    };
    
    loadVoices();
    
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/agents', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAgents(data);
      }
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Voice preview function
  const previewVoice = (voiceName: string, language: string) => {
    const sampleTexts: Record<string, string> = {
      'hi-IN': 'नमस्ते! मैं आपका AI सहायक हूं।',
      'ta-IN': 'வணக்கம்! நான் உங்கள் AI உதவியாளர்.',
      'te-IN': 'నమస్కారం! నేను మీ AI సహాయకుడిని.',
      'en-IN': 'Hello! I am your AI assistant.',
      'bn-IN': 'নমস্কার! আমি আপনার AI সহায়ক।',
      'mr-IN': 'नमस्कार! मी तुमचा AI सहाय्यक आहे।',
      'kn-IN': 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ AI ಸಹಾಯಕ.',
      'ml-IN': 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ AI സഹായി.',
      'gu-IN': 'નમસ્તે! હું તમારો AI સહાયક છું.',
      'pa-IN': 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ AI ਸਹਾਇਕ ਹਾਂ.',
    };
    
    const text = sampleTexts[language] || 'Hello! This is a voice preview.';
    const voice = availableVoices.find(v => v.name === voiceName);
    
    if (voice) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
      toast({ title: "🔊 Playing voice preview" });
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    
    const agentData = {
      name: form.get("name") as string,
      voiceModel: form.get("voiceModel") as string,
      language: form.get("language") as string,
      systemPrompt: form.get("systemPrompt") as string,
      greeting: form.get("greeting") as string,
      temperature: parseFloat(form.get("temperature") as string) || 0.7,
      maxTokens: parseInt(form.get("maxTokens") as string) || 150,
      // Voice selection fields
      voiceProvider: form.get("voiceProvider") as string || 'gtts',
      voiceName: form.get("voiceName") as string || null,
      voiceLang: form.get("voiceLang") as string || null,
    };

    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/agents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(agentData),
      });

      if (response.ok) {
        const newAgent = await response.json();
        setAgents((prev) => [...prev, newAgent]);
        setOpen(false);
        // Reset voice selection states
        setVoiceProvider('gtts');
        setSelectedVoice('');
        setSelectedLanguage('en-IN');
        toast({ title: "Agent created", description: `${newAgent.name} is now active.` });
        // Form will reset when dialog closes
      } else {
        const error = await response.json();
        toast({ title: "Error", description: error.error || "Failed to create agent", variant: "destructive" });
      }
    } catch (error) {
      console.error('Failed to create agent:', error);
      toast({ title: "Error", description: "Failed to connect to server", variant: "destructive" });
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`http://localhost:3001/api/agents/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)));
        toast({ title: "Status updated" });
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const deleteAgent = async (id: string) => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`http://localhost:3001/api/agents/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setAgents((prev) => prev.filter((a) => a.id !== id));
        toast({ title: "Agent deleted" });
      }
    } catch (error) {
      console.error('Failed to delete agent:', error);
    }
  };

  const startTestCall = (agent: Agent) => {
    setTestCallAgent(agent);
    setTestMessages([
      { role: 'assistant', content: agent.greeting || 'Hello! How can I help you today?' }
    ]);
    setTestInput('');
  };

  const sendTestMessage = async () => {
    if (!testInput.trim() || !testCallAgent) return;

    const userMessage = testInput.trim();
    setTestInput('');
    setTestMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setTestLoading(true);

    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/agents/test-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          agentId: testCallAgent.id,
          message: userMessage,
          conversationHistory: testMessages,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTestMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        toast({ title: "Error", description: "Failed to get response", variant: "destructive" });
      }
    } catch (error) {
      console.error('Test call error:', error);
      toast({ title: "Error", description: "Failed to connect to agent", variant: "destructive" });
    } finally {
      setTestLoading(false);
    }
  };

  // Voice call functions
  const startVoiceCall = (agent: Agent) => {
    setVoiceCallAgent(agent);
    setTestMessages([]);
    setIsVoiceActive(true);
    
    // Start call duration timer
    setCallStartTime(new Date());
    setCallDuration(0);
    
    // Update duration every second
    callTimerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    
    // Speak greeting using agent's voice settings
    const greeting = agent.greeting || 'Hello! How can I help you today?';
    setTestMessages([{ role: 'assistant', content: greeting }]);
    speakTextWithTTS(greeting, agent.language, agent); // Pass agent object
  };

  const speakTextWithTTS = async (text: string, language: string = 'en-IN', agent?: any) => {
    // Check if agent has browser voice configured
    if (agent?.voiceProvider === 'browser' && agent.voiceName) {
      // Use browser voice
      const voice = availableVoices.find(v => v.name === agent.voiceName);
      
      if (voice) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
        console.log(`🔊 Using browser voice: ${voice.name}`);
        return; // Exit early, don't use gTTS
      }
    }
    
    // Fallback to gTTS (existing code)
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/tts/synthesize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          text,
          language,
          gender: 'Female',
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        audio.play();
        
        // Clean up URL after playing
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
        };
      } else {
        // Fallback to browser TTS
        speakText(text);
      }
    } catch (error) {
      console.error('TTS error:', error);
      // Fallback to browser TTS
      speakText(text);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voiceCallAgent?.language || 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Whisper-based speech recognition
  const startWhisperListening = async () => {
    try {
      setIsListening(true);
      setInterimTranscript('Recording... (speak now)');
      
      // Get microphone access with better audio quality
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000, // Whisper works best with 16kHz
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      // Create MediaRecorder with better settings
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
        ? 'audio/webm;codecs=opus' 
        : 'audio/webm';
      
      const recorder = new MediaRecorder(stream, {
        mimeType: mimeType,
        audioBitsPerSecond: 128000
      });
      
      const audioChunks: Blob[] = [];
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunks.push(e.data);
        }
      };
      
      recorder.onstop = async () => {
        setInterimTranscript('Processing... please wait');
        
        // Create audio blob
        const audioBlob = new Blob(audioChunks, { type: mimeType });
        
        console.log(`Audio recorded: ${audioBlob.size} bytes, ${mimeType}`);
        
        // Send to Whisper server
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.webm');
        formData.append('language', voiceCallAgent?.language || 'en-IN');
        
        try {
          const response = await fetch('http://localhost:5001/transcribe', {
            method: 'POST',
            body: formData,
          });
          
          const data = await response.json();
          
          if (data.success) {
            const transcript = data.text;
            console.log(`✅ Whisper transcript (${data.time}s):`, transcript);
            
            setIsListening(false);
            setInterimTranscript('');
            
            // Add user message
            setTestMessages(prev => [...prev, { role: 'user', content: transcript }]);
            
            // Get AI response
            await getVoiceResponse(transcript);
          } else {
            throw new Error(data.error || 'Transcription failed');
          }
        } catch (error) {
          console.error('Whisper error:', error);
          setIsListening(false);
          setInterimTranscript('');
          toast({ 
            title: "Transcription Error", 
            description: "Could not transcribe audio. Try speaking more clearly or use text input.", 
            variant: "destructive" 
          });
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      // Start recording
      recorder.start();
      setMediaRecorder(recorder);
      
      console.log('🎤 Whisper recording started (speak for up to 15 seconds)...');
      
      // Auto-stop after 15 seconds (longer recording time)
      setTimeout(() => {
        if (recorder.state === 'recording') {
          console.log('⏱️ Auto-stopping after 15 seconds');
          recorder.stop();
        }
      }, 15000);
      
    } catch (error) {
      console.error('Microphone error:', error);
      setIsListening(false);
      setInterimTranscript('');
      toast({ 
        title: "Microphone Error", 
        description: "Could not access microphone. Check permissions or try text input.", 
        variant: "destructive" 
      });
    }
  };

  const stopWhisperListening = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      console.log('🎤 Whisper recording stopped by user');
    }
  };

  // Deepgram streaming speech recognition
  const startDeepgramListening = async () => {
    try {
      setIsListening(true);
      setInterimTranscript('Connecting to Deepgram...');
      
      // Get Deepgram API key from backend
      const token = localStorage.getItem("auth_token");
      const keyResponse = await fetch('http://localhost:3001/api/deepgram/key', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!keyResponse.ok) {
        const errorText = await keyResponse.text();
        console.error('Failed to get Deepgram key:', errorText);
        throw new Error('Deepgram API key not configured. Add DEEPGRAM_API_KEY to .env file.');
      }
      
      const { apiKey } = await keyResponse.json();
      
      if (!apiKey || apiKey === 'your_deepgram_api_key_here') {
        throw new Error('Deepgram API key not set. Please add a valid key to .env file.');
      }
      
      console.log('🔑 Got Deepgram key, length:', apiKey.length);
      
      // Get microphone access with optimized settings
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
          channelCount: 1,
        } 
      });
      
      // Connect to Deepgram with proper authentication
      const language = voiceCallAgent?.language || 'en-IN';
      
      // Use token in URL query parameter (Deepgram's recommended browser approach)
      const wsUrl = 
        `wss://api.deepgram.com/v1/listen?` +
        `token=${apiKey}&` +
        `model=nova-2&` +
        `language=${language}&` +
        `smart_format=true&` +
        `punctuate=true&` +
        `interim_results=true&` +
        `endpointing=300&` +
        `vad_events=true&` +
        `utterance_end_ms=1000&` +
        `filler_words=false`;
      
      console.log('🔗 Connecting to Deepgram...');
      
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('✅ Deepgram connected');
        setInterimTranscript('Listening... (speak naturally)');
        
        // Send keepalive message every 5 seconds
        keepAliveIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'KeepAlive' }));
          }
        }, 5000);
        
        // Create MediaRecorder to send audio to Deepgram
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm';
        
        const recorder = new MediaRecorder(stream, {
          mimeType,
          audioBitsPerSecond: 16000  // Lower bitrate for speech
        });
        
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0 && ws.readyState === WebSocket.OPEN) {
            // Send audio blob directly
            e.data.arrayBuffer().then(buffer => {
              ws.send(buffer);
            });
          }
        };
        
        recorder.start(100); // Send chunks every 100ms for better real-time
        setMediaRecorder(recorder);
        
        console.log('🎤 Recording started with', mimeType);
      };
      
      ws.onmessage = async (message) => {
        const data = JSON.parse(message.data);
        
        if (data.type === 'Results') {
          const transcript = data.channel?.alternatives[0]?.transcript;
          const isFinal = data.is_final;
          
          if (transcript && transcript.trim().length > 0) {
            if (isFinal) {
              console.log('✅ Deepgram final:', transcript);
              setInterimTranscript('');
              
              // Add user message
              setTestMessages(prev => [...prev, { role: 'user', content: transcript }]);
              
              // Get AI response
              await getVoiceResponse(transcript);
            } else {
              // Show interim results
              setInterimTranscript(transcript);
              console.log('⏳ Deepgram interim:', transcript);
            }
          }
        } else if (data.type === 'UtteranceEnd') {
          console.log('🔚 Utterance ended');
        } else if (data.type === 'SpeechStarted') {
          console.log('🎤 Speech detected');
          setInterimTranscript('Listening...');
        } else if (data.type === 'Metadata') {
          console.log('📊 Deepgram metadata:', data);
        }
      };
      
      ws.onerror = (error) => {
        console.error('Deepgram WebSocket error:', error);
        if (keepAliveIntervalRef.current) {
          clearInterval(keepAliveIntervalRef.current);
          keepAliveIntervalRef.current = null;
        }
        setIsListening(false);
        setInterimTranscript('');
        
        console.log('⚠️ Deepgram connection failed, switching to Whisper');
        
        toast({ 
          title: "Using Whisper AI", 
          description: "Deepgram unavailable. Switched to Whisper (90-92% accurate).", 
        });
        stream.getTracks().forEach(track => track.stop());
        
        // Auto-switch to Whisper
        setVoiceMode('whisper');
      };
      
      ws.onclose = () => {
        console.log('Deepgram disconnected');
        if (keepAliveIntervalRef.current) {
          clearInterval(keepAliveIntervalRef.current);
          keepAliveIntervalRef.current = null;
        }
        setIsListening(false);
        setInterimTranscript('');
        stream.getTracks().forEach(track => track.stop());
      };
      
      setDeepgramSocket(ws);
      
    } catch (error) {
      console.error('Deepgram setup error:', error);
      setIsListening(false);
      setInterimTranscript('');
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      console.log('⚠️ Deepgram not available, using Whisper instead');
      
      // Silently switch to Whisper without showing error toast
      setVoiceMode('whisper');
      
      // Show a subtle info message instead of error
      toast({ 
        title: "Using Whisper AI", 
        description: "Deepgram unavailable. Whisper AI active (90-92% accurate).", 
      });
    }
  };

  const stopDeepgramListening = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    }
    if (deepgramSocket) {
      deepgramSocket.close();
      setDeepgramSocket(null);
    }
    if (keepAliveIntervalRef.current) {
      clearInterval(keepAliveIntervalRef.current);
      keepAliveIntervalRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
    console.log('🎤 Deepgram stopped');
  };

  // Browser-based speech recognition (fallback)
  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({ 
        title: "Not Supported", 
        description: "Speech recognition is not supported in your browser. Try Chrome or Edge.", 
        variant: "destructive" 
      });
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    // Optimize for better accuracy and longer listening
    recognition.lang = voiceCallAgent?.language || 'en-US';
    recognition.continuous = true; // Keep listening for longer phrases
    recognition.interimResults = true; // Show interim results for faster feedback
    recognition.maxAlternatives = 1; // Only get best result (faster)

    let finalTranscript = '';
    let silenceTimer: NodeJS.Timeout | null = null;

    recognition.onstart = () => {
      setIsListening(true);
      finalTranscript = '';
      setInterimTranscript('');
      console.log('🎤 Listening started...');
    };

    recognition.onresult = async (event: any) => {
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
          console.log('✅ Final part:', transcript);
        } else {
          interimTranscript += transcript;
          console.log('⏳ Interim:', transcript);
        }
      }

      // Update UI with interim results
      setInterimTranscript(finalTranscript + interimTranscript);

      // Clear existing timer
      if (silenceTimer) {
        clearTimeout(silenceTimer);
      }

      // Wait for 1.5 seconds of silence before processing
      silenceTimer = setTimeout(async () => {
        if (finalTranscript.trim()) {
          recognition.stop();
          setIsListening(false);
          setInterimTranscript('');
          
          const fullText = finalTranscript.trim();
          console.log('✅ Complete transcript:', fullText);
          
          // Add user message
          setTestMessages(prev => [...prev, { role: 'user', content: fullText }]);
          
          // Get AI response
          await getVoiceResponse(fullText);
        }
      }, 1500); // Wait 1.5 seconds of silence
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setInterimTranscript('');
      
      if (silenceTimer) {
        clearTimeout(silenceTimer);
      }
      
      if (event.error === 'no-speech') {
        toast({ 
          title: "No Speech Detected", 
          description: "Please speak clearly or use text input below.", 
          variant: "destructive" 
        });
      } else if (event.error === 'network') {
        toast({ 
          title: "Network Error", 
          description: "Check your internet connection or use text input.", 
          variant: "destructive" 
        });
      } else if (event.error === 'aborted') {
        // User stopped manually, don't show error
        console.log('Recognition aborted by user');
      } else {
        toast({ 
          title: "Recognition Error", 
          description: "Speech recognition failed. Please use text input below for best results.", 
          variant: "destructive" 
        });
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');
      if (silenceTimer) {
        clearTimeout(silenceTimer);
      }
      console.log('🎤 Listening ended');
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const getVoiceResponse = async (userMessage: string) => {
    if (!voiceCallAgent) return;

    setTestLoading(true);
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/agents/voice-call-stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          agentId: voiceCallAgent.id,
          message: userMessage,
          conversationHistory: testMessages,
        }),
      });

      console.log('📡 Response status:', response.status, response.statusText);
      console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Backend error:', errorText);
        throw new Error(`Backend error: ${response.status} - ${errorText}`);
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';
      let currentMessageIndex = -1;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const jsonStr = line.slice(6).trim();
                if (!jsonStr) continue; // Skip empty lines
                
                const data = JSON.parse(jsonStr);

                if (data.type === 'sentence') {
                  // Got a complete sentence - speak it immediately!
                  console.log(`⚡ Sentence ${data.index}: ${data.content}`);
                  
                  // Update UI with full response so far
                  fullResponse = data.full;
                  
                  if (currentMessageIndex === -1) {
                    // First sentence - add new message
                    setTestMessages(prev => [...prev, { role: 'assistant', content: fullResponse }]);
                    currentMessageIndex = testMessages.length + 1;
                  } else {
                    // Update existing message
                    setTestMessages(prev => {
                      const newMessages = [...prev];
                      newMessages[newMessages.length - 1] = { role: 'assistant', content: fullResponse };
                      return newMessages;
                    });
                  }

                  // Speak this sentence immediately (parallel processing!)
                  speakTextWithTTS(data.content, voiceCallAgent.language, voiceCallAgent);
                  
                } else if (data.type === 'done') {
                  // Stream complete
                  fullResponse = data.full;
                  console.log('✅ Stream complete:', fullResponse);
                  
                  // Final update
                  setTestMessages(prev => {
                    const newMessages = [...prev];
                    if (newMessages.length > 0) {
                      newMessages[newMessages.length - 1] = { role: 'assistant', content: fullResponse };
                    }
                    return newMessages;
                  });
                  
                } else if (data.type === 'error') {
                  console.error('❌ Backend error:', data.error);
                  toast({ 
                    title: "AI Error", 
                    description: data.error || 'Failed to get AI response', 
                    variant: "destructive" 
                  });
                  // Don't throw - just show error and continue
                }
              } catch (e) {
                console.error('Parse error:', e, 'Line:', line);
                // Don't throw - just log and continue
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Voice call error:', error);
      toast({ 
        title: "Error", 
        description: `Failed to connect: ${error instanceof Error ? error.message : 'Network error'}`, 
        variant: "destructive" 
      });
    } finally {
      setTestLoading(false);
    }
  };

  const endVoiceCall = async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    // Stop Deepgram if active
    if (deepgramSocket) {
      deepgramSocket.close();
      setDeepgramSocket(null);
    }
    
    // Clear keepalive interval
    if (keepAliveIntervalRef.current) {
      clearInterval(keepAliveIntervalRef.current);
      keepAliveIntervalRef.current = null;
    }
    
    // Stop media recorder
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    }
    
    window.speechSynthesis.cancel();
    
    // Stop the timer
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
    
    // Save call duration to database
    if (voiceCallAgent && callStartTime && callDuration > 0) {
      try {
        const token = localStorage.getItem("auth_token");
        await fetch('http://localhost:3001/api/calls', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            agentId: voiceCallAgent.id,
            callerPhone: 'test-call',
            duration: callDuration,
            status: 'COMPLETED',
            transcript: testMessages,
          }),
        });
        
        toast({ 
          title: "Call Ended", 
          description: `Duration: ${Math.floor(callDuration / 60)}:${(callDuration % 60).toString().padStart(2, '0')}` 
        });
      } catch (error) {
        console.error('Failed to save call:', error);
      }
    }
    
    setIsVoiceActive(false);
    setIsListening(false);
    setVoiceCallAgent(null);
    setTestMessages([]);
    setCallDuration(0);
    setCallStartTime(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading agents...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Voice Agents</h1>
          <p className="text-sm text-muted-foreground mt-1">Create and manage your AI voice agents</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-accent text-primary-foreground">
              <Plus className="mr-2 h-4 w-4" /> Create Agent
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">Create New Voice Agent</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Agent Name *</Label>
                <Input name="name" placeholder="e.g. Sales Assistant" required className="bg-secondary border-border" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Voice Model *</Label>
                  <Select name="voiceModel" defaultValue="nova" required>
                    <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nova">Nova (Female)</SelectItem>
                      <SelectItem value="aria">Aria (Female)</SelectItem>
                      <SelectItem value="echo">Echo (Male)</SelectItem>
                      <SelectItem value="onyx">Onyx (Male)</SelectItem>
                      <SelectItem value="shimmer">Shimmer (Female)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Language *</Label>
                  <Select 
                    name="language" 
                    defaultValue="en-IN" 
                    required
                    onValueChange={(value) => setSelectedLanguage(value)}
                  >
                    <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-IN">English (India)</SelectItem>
                      <SelectItem value="hi-IN">Hindi (हिन्दी)</SelectItem>
                      <SelectItem value="ta-IN">Tamil (தமிழ்)</SelectItem>
                      <SelectItem value="te-IN">Telugu (తెలుగు)</SelectItem>
                      <SelectItem value="bn-IN">Bengali (বাংলা)</SelectItem>
                      <SelectItem value="mr-IN">Marathi (मराठी)</SelectItem>
                      <SelectItem value="kn-IN">Kannada (ಕನ್ನಡ)</SelectItem>
                      <SelectItem value="ml-IN">Malayalam (മലയാളം)</SelectItem>
                      <SelectItem value="gu-IN">Gujarati (ગુજરાતી)</SelectItem>
                      <SelectItem value="pa-IN">Punjabi (ਪੰਜਾਬੀ)</SelectItem>
                      <SelectItem value="ne-IN">Nepali (नेपाली)</SelectItem>
                      <SelectItem value="sa-IN">Sanskrit (संस्कृत)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">100% FREE Indian language voices</p>
                </div>
              </div>

              {/* Voice Provider Selection */}
              <div className="space-y-2">
                <Label>Voice Provider *</Label>
                <Select 
                  name="voiceProvider" 
                  defaultValue="gtts"
                  onValueChange={(value) => setVoiceProvider(value as 'gtts' | 'browser')}
                >
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gtts">
                      🌐 gTTS (Server) - Natural, all languages
                    </SelectItem>
                    <SelectItem value="browser">
                      🎙️ Browser Voices - Multiple options, instant
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {voiceProvider === 'gtts' 
                    ? 'Server-side TTS with consistent quality across all devices' 
                    : 'Use system voices - quality varies by device'}
                </p>
              </div>

              {/* Browser Voice Selection (only show if browser provider selected) */}
              {voiceProvider === 'browser' && (
                <div className="space-y-2">
                  <Label>Select Voice *</Label>
                  <Select 
                    name="voiceName"
                    value={selectedVoice}
                    onValueChange={(value) => {
                      setSelectedVoice(value);
                      const voice = availableVoices.find(v => v.name === value);
                      if (voice) {
                        const langInput = document.querySelector('[name="voiceLang"]') as HTMLInputElement;
                        if (langInput) langInput.value = voice.lang;
                      }
                    }}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue placeholder="Choose a voice..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {availableVoices
                        .filter(voice => {
                          const langPrefix = selectedLanguage.split('-')[0];
                          return voice.lang.startsWith(langPrefix) || voice.lang === selectedLanguage;
                        })
                        .map(voice => (
                          <SelectItem key={voice.name} value={voice.name}>
                            {voice.name} ({voice.lang})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  
                  {/* Hidden input to store voice language */}
                  <input type="hidden" name="voiceLang" />
                  
                  {/* Voice Preview Button */}
                  {selectedVoice && (
                    <Button 
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => previewVoice(selectedVoice, selectedLanguage)}
                    >
                      🔊 Preview Voice
                    </Button>
                  )}
                  
                  <p className="text-xs text-muted-foreground">
                    {availableVoices.filter(v => {
                      const langPrefix = selectedLanguage.split('-')[0];
                      return v.lang.startsWith(langPrefix);
                    }).length} voices available for this language
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label>Greeting Message</Label>
                <Input 
                  name="greeting" 
                  placeholder="Hello! How can I help you today?" 
                  className="bg-secondary border-border" 
                />
                <p className="text-xs text-muted-foreground">First message the agent will say</p>
              </div>

              <div className="space-y-2">
                <Label>System Prompt *</Label>
                <Textarea 
                  name="systemPrompt" 
                  placeholder="You are a helpful sales assistant for an e-commerce company. Be friendly, professional, and help customers with their inquiries..." 
                  className="bg-secondary border-border" 
                  rows={4}
                  required
                />
                <p className="text-xs text-muted-foreground">Define the agent's personality and role</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Temperature (0-1)</Label>
                  <Input 
                    name="temperature" 
                    type="number" 
                    step="0.1" 
                    min="0" 
                    max="1" 
                    defaultValue="0.7"
                    className="bg-secondary border-border" 
                  />
                  <p className="text-xs text-muted-foreground">Creativity level</p>
                </div>

                <div className="space-y-2">
                  <Label>Max Response Length</Label>
                  <Input 
                    name="maxTokens" 
                    type="number" 
                    min="50" 
                    max="500" 
                    defaultValue="150"
                    className="bg-secondary border-border" 
                  />
                  <p className="text-xs text-muted-foreground">Tokens per response</p>
                </div>
              </div>

              <Button type="submit" className="w-full gradient-accent text-primary-foreground">
                <Bot className="mr-2 h-4 w-4" /> Create Agent
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {agents.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No agents yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Create your first voice agent to get started</p>
            <Button onClick={() => setOpen(true)} className="gradient-accent text-primary-foreground">
              <Plus className="mr-2 h-4 w-4" /> Create Your First Agent
            </Button>
          </div>
        ) : (
          agents.map((agent) => (
            <div key={agent.id} className="rounded-lg border bg-card p-5 transition-all hover:glow-accent">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-secondary p-2.5">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{agent.name}</h3>
                    <p className="text-xs text-muted-foreground">{agent.voiceModel} · {agent.language}</p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => navigate(`/agents/detail?id=${agent.id}`)}>
                      <Eye className="mr-2 h-3 w-3" /> View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setConfigureAgent(agent)}>
                      <Settings2 className="mr-2 h-3 w-3" /> Configure
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => startVoiceCall(agent)}>
                      <Phone className="mr-2 h-3 w-3" /> Voice Call
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => startTestCall(agent)}>
                      <MessageSquare className="mr-2 h-3 w-3" /> Text Chat
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Pencil className="mr-2 h-3 w-3" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => deleteAgent(agent.id)} className="text-destructive">
                      <Trash2 className="mr-2 h-3 w-3" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {agent.greeting && (
                <div className="mb-3 p-2 bg-secondary/50 rounded text-xs text-muted-foreground flex items-start gap-2">
                  <MessageSquare className="h-3 w-3 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{agent.greeting}</span>
                </div>
              )}

              <div className="space-y-2 text-xs text-muted-foreground mb-4">
                <div className="flex justify-between">
                  <span>Temperature:</span>
                  <span className="text-foreground">{agent.temperature || 0.7}</span>
                </div>
                <div className="flex justify-between">
                  <span>Max tokens:</span>
                  <span className="text-foreground">{agent.maxTokens || 150}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-2">
                  <Switch 
                    checked={agent.status === 'ACTIVE'} 
                    onCheckedChange={() => toggleStatus(agent.id, agent.status)} 
                  />
                  <span className={`text-xs ${agent.status === 'ACTIVE' ? "text-success" : "text-muted-foreground"}`}>
                    {agent.status === 'ACTIVE' ? "Active" : "Inactive"}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {agent.totalCalls?.toLocaleString() || 0} calls
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Configure Agent Dialog */}
      <Dialog open={!!configureAgent} onOpenChange={() => setConfigureAgent(null)}>
        <DialogContent className="bg-card border max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">Configure Agent: {configureAgent?.name}</DialogTitle>
          </DialogHeader>
          
          {configureAgent && (
            <div className="space-y-6">
              {/* Agent Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/50 rounded-lg">
                <div>
                  <p className="text-xs text-muted-foreground">Voice Model</p>
                  <p className="text-sm font-medium text-foreground">{configureAgent.voiceModel}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Language</p>
                  <p className="text-sm font-medium text-foreground">{configureAgent.language}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Temperature</p>
                  <p className="text-sm font-medium text-foreground">{configureAgent.temperature || 0.7}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Max Tokens</p>
                  <p className="text-sm font-medium text-foreground">{configureAgent.maxTokens || 150}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="text-sm font-medium text-foreground">{configureAgent.status}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Calls</p>
                  <p className="text-sm font-medium text-foreground">{configureAgent.totalCalls || 0}</p>
                </div>
              </div>

              {/* Greeting */}
              {configureAgent.greeting && (
                <div className="space-y-2">
                  <Label>Greeting Message</Label>
                  <div className="p-3 bg-secondary/50 rounded-lg text-sm text-foreground">
                    {configureAgent.greeting}
                  </div>
                </div>
              )}

              {/* System Prompt */}
              <div className="space-y-2">
                <Label>System Prompt</Label>
                <div className="p-3 bg-secondary/50 rounded-lg text-sm text-foreground max-h-40 overflow-y-auto">
                  {configureAgent.systemPrompt}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t">
                <Button 
                  className="flex-1 gradient-accent text-primary-foreground"
                  onClick={() => {
                    setConfigureAgent(null);
                    startVoiceCall(configureAgent);
                  }}
                >
                  <Phone className="mr-2 h-4 w-4" />
                  Voice Call
                </Button>
                <Button 
                  className="flex-1"
                  variant="outline"
                  onClick={() => {
                    setConfigureAgent(null);
                    startTestCall(configureAgent);
                  }}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Text Chat
                </Button>
              </div>

              {/* Agent ID for API */}
              <div className="p-3 bg-secondary/50 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Agent ID (for API integration)</p>
                <code className="text-xs text-foreground font-mono">{configureAgent.id}</code>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Test Call Dialog */}
      <Dialog open={!!testCallAgent} onOpenChange={() => setTestCallAgent(null)}>
        <DialogContent className="bg-card border max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-foreground">Test Call: {testCallAgent?.name}</DialogTitle>
          </DialogHeader>
          
          {testCallAgent && (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-secondary/20 rounded-lg mb-4">
                {testMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-secondary text-foreground'
                    }`}>
                      <p className="text-sm">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {testLoading && (
                  <div className="flex justify-start">
                    <div className="bg-secondary text-foreground rounded-lg p-3">
                      <p className="text-sm">Thinking...</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <Input
                  value={testInput}
                  onChange={(e) => setTestInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !testLoading && sendTestMessage()}
                  placeholder="Type your message..."
                  className="flex-1"
                  disabled={testLoading}
                />
                <Button 
                  onClick={sendTestMessage}
                  disabled={testLoading || !testInput.trim()}
                  className="gradient-accent text-primary-foreground"
                >
                  Send
                </Button>
              </div>

              <p className="text-xs text-muted-foreground mt-2">
                This is a simulated conversation. Press Enter or click Send to chat with the agent.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Voice Call Dialog */}
      <Dialog open={isVoiceActive} onOpenChange={() => endVoiceCall()}>
        <DialogContent className="bg-card border max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-foreground">Voice Call: {voiceCallAgent?.name}</DialogTitle>
              {/* Live Call Duration */}
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-primary animate-pulse" />
                <span className="font-mono text-foreground font-semibold">
                  {Math.floor(callDuration / 60)}:{(callDuration % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>
          </DialogHeader>
          
          {voiceCallAgent && (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Voice Status */}
              <div className="flex items-center justify-center p-6 bg-secondary/20 rounded-lg mb-4">
                <div className="text-center space-y-4">
                  <div className={`mx-auto h-20 w-20 rounded-full flex items-center justify-center ${
                    isListening ? 'bg-red-500/20 animate-pulse' : 'bg-primary/20'
                  }`}>
                    {isListening ? (
                      <Mic className="h-10 w-10 text-red-500" />
                    ) : (
                      <Phone className="h-10 w-10 text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-foreground">
                      {isListening ? 'Listening...' : testLoading ? 'Agent is thinking...' : 'Ready to talk'}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {voiceCallAgent.language} • {voiceCallAgent.voiceModel}
                    </p>
                    {/* Show what's being heard in real-time */}
                    {isListening && interimTranscript && (
                      <div className="mt-3 p-3 bg-primary/10 rounded-lg">
                        <p className="text-sm text-foreground font-medium">{interimTranscript}</p>
                        {useWhisper && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Speak clearly. Click microphone again to stop, or wait 15 seconds.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Conversation History */}
              <div className="flex-1 overflow-y-auto space-y-3 p-4 bg-secondary/10 rounded-lg mb-4 max-h-60">
                {testMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-secondary text-foreground'
                    }`}>
                      <p className="text-xs font-semibold mb-1">
                        {msg.role === 'user' ? '👤 You' : '🤖 Agent'}
                      </p>
                      <p className="text-sm">{msg.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Controls */}
              <div className="flex flex-col items-center gap-4 pt-4">
                <div className="flex items-center gap-4">
                  <Button
                    size="lg"
                    onClick={() => {
                      if (isListening) {
                        // Stop based on current mode
                        if (voiceMode === 'whisper') stopWhisperListening();
                        else if (voiceMode === 'deepgram') stopDeepgramListening();
                        else if (recognitionRef.current) recognitionRef.current.stop();
                      } else {
                        // Start based on selected mode
                        if (voiceMode === 'whisper') startWhisperListening();
                        else if (voiceMode === 'deepgram') startDeepgramListening();
                        else startListening();
                      }
                    }}
                    disabled={testLoading}
                    className={`h-16 w-16 rounded-full ${
                      isListening 
                        ? 'bg-red-500 hover:bg-red-600' 
                        : 'gradient-accent'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="h-8 w-8" />
                    ) : (
                      <Mic className="h-8 w-8" />
                    )}
                  </Button>
                  <Button
                    variant="destructive"
                    size="lg"
                    onClick={endVoiceCall}
                    className="h-16 px-8"
                  >
                    <Phone className="mr-2 h-5 w-5" />
                    End Call
                  </Button>
                </div>
                
                {/* Recognition method toggle */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Using:</span>
                  <button
                    onClick={() => {
                      if (voiceMode === 'whisper') setVoiceMode('deepgram');
                      else if (voiceMode === 'deepgram') setVoiceMode('browser');
                      else setVoiceMode('whisper');
                    }}
                    className="underline hover:text-foreground"
                  >
                    {voiceMode === 'whisper' && '🎙️ Whisper AI (90-92%)'}
                    {voiceMode === 'deepgram' && '⚡ Deepgram Stream (95-98%)'}
                    {voiceMode === 'browser' && '🌐 Browser (80-90%)'}
                  </button>
                  <span>• Click to switch</span>
                </div>
              </div>

              {/* Text Input Fallback */}
              <div className="flex gap-2 mt-4">
                <Input
                  value={testInput}
                  onChange={(e) => setTestInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !testLoading && testInput.trim()) {
                      const message = testInput.trim();
                      setTestInput('');
                      setTestMessages(prev => [...prev, { role: 'user', content: message }]);
                      getVoiceResponse(message);
                    }
                  }}
                  placeholder="Or type your message here if speech fails..."
                  className="flex-1"
                  disabled={testLoading || isListening}
                />
                <Button 
                  onClick={() => {
                    if (testInput.trim()) {
                      const message = testInput.trim();
                      setTestInput('');
                      setTestMessages(prev => [...prev, { role: 'user', content: message }]);
                      getVoiceResponse(message);
                    }
                  }}
                  disabled={testLoading || !testInput.trim() || isListening}
                  variant="outline"
                >
                  Send
                </Button>
              </div>

              <p className="text-xs text-muted-foreground text-center mt-4">
                Click microphone to speak, or type your message above. Agent responds with voice.
              </p>
              <p className="text-xs text-muted-foreground text-center mt-1">
                Speech recognition works best in Chrome/Edge. Type if it fails.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
