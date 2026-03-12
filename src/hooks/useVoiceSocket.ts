import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface Message {
  role: 'agent' | 'caller';
  text: string;
  timestamp?: string;
}

interface AudioChunk {
  audio: ArrayBuffer;
  sentenceIndex: number;
  text: string;
}

interface UseVoiceSocketProps {
  agentId: string;
  onTranscript?: (message: Message) => void;
  onAudioResponse?: (audioChunk: ArrayBuffer) => void;
  onError?: (error: string) => void;
}

export function useVoiceSocket({ agentId, onTranscript, onAudioResponse, onError }: UseVoiceSocketProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [callId, setCallId] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioQueueRef = useRef<Map<number, ArrayBuffer[]>>(new Map());
  const isPlayingRef = useRef(false);
  const nextSentenceToPlayRef = useRef(0);

  // Initialize socket connection
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
      console.error('No auth token found');
      return;
    }

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', {
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('✓ WebSocket connected');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('✗ WebSocket disconnected');
      setIsConnected(false);
      setIsCallActive(false);
    });

    socket.on('call:started', (data) => {
      console.log('Call started:', data);
      setCallId(data.callId);
      setIsCallActive(true);
    });

    socket.on('call:transcript', (message: Message) => {
      console.log('Transcript:', message);
      onTranscript?.(message);
    });

    socket.on('call:interim-transcript', (message: Message) => {
      console.log('Interim transcript:', message.text);
      // You can handle interim results differently if needed
    });

    socket.on('call:ai-chunk', (data: { chunk: string }) => {
      console.log('AI chunk:', data.chunk);
    });

    socket.on('call:audio-response', (data: AudioChunk | ArrayBuffer) => {
      // Handle both new format (with sentenceIndex) and old format (raw buffer)
      if (data instanceof ArrayBuffer) {
        // Old format - play immediately
        onAudioResponse?.(data);
        playAudioBuffer(data);
      } else {
        // New format - queue by sentence index
        const { audio, sentenceIndex } = data;
        
        // Add to queue
        if (!audioQueueRef.current.has(sentenceIndex)) {
          audioQueueRef.current.set(sentenceIndex, []);
        }
        audioQueueRef.current.get(sentenceIndex)!.push(audio);
        
        // Try to play queued audio
        playQueuedAudio();
      }
    });

    socket.on('call:error', (data) => {
      console.error('Call error:', data.error);
      onError?.(data.error);
    });

    socket.on('call:ended', (data) => {
      console.log('Call ended:', data);
      setIsCallActive(false);
      setCallId(null);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [onTranscript, onAudioResponse, onError]);

  // Start call
  const startCall = useCallback(async () => {
    if (!socketRef.current || !isConnected) {
      console.error('Socket not connected');
      return;
    }

    try {
      // Request microphone access with optimized constraints
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,           // Remove echo
          noiseSuppression: true,           // Remove background noise
          autoGainControl: true,            // Normalize volume
          sampleRate: 16000,                // Optimal for speech recognition
          channelCount: 1,                  // Mono audio
        } 
      });

      // Determine best audio format
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/webm';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/ogg;codecs=opus';
      }

      // Create MediaRecorder with optimized settings
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        audioBitsPerSecond: 128000,         // Good quality for speech
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && socketRef.current) {
          // Convert blob to array buffer and send
          event.data.arrayBuffer().then((buffer) => {
            socketRef.current?.emit('call:audio', buffer);
          });
        }
      };

      // Send chunks every 100ms for MAXIMUM speed (Vapi uses ~100ms)
      mediaRecorder.start(100);
      mediaRecorderRef.current = mediaRecorder;

      // Initialize audio context for playback
      audioContextRef.current = new AudioContext();

      // Reset audio queue for new call
      audioQueueRef.current.clear();
      nextSentenceToPlayRef.current = 0;
      isPlayingRef.current = false;

      // Emit start call event
      socketRef.current.emit('call:start', {
        agentId,
        callerPhone: 'browser-call',
      });

    } catch (error) {
      console.error('Failed to start call:', error);
      onError?.('Failed to access microphone');
    }
  }, [agentId, isConnected, onError]);

  // End call
  const endCall = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('call:end');
    }

    // Stop media recorder
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      mediaRecorderRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Clear audio queue
    audioQueueRef.current.clear();
    nextSentenceToPlayRef.current = 0;
    isPlayingRef.current = false;

    setIsCallActive(false);
    setCallId(null);
  }, []);

  // Play audio buffer
  const playAudioBuffer = useCallback(async (audioData: ArrayBuffer) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    try {
      const audioBuffer = await audioContextRef.current.decodeAudioData(audioData.slice(0));
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      return new Promise<void>((resolve) => {
        source.onended = () => resolve();
        source.start();
      });
    } catch (error) {
      console.error('Failed to play audio:', error);
    }
  }, []);

  // Play queued audio in order
  const playQueuedAudio = useCallback(async () => {
    if (isPlayingRef.current) return;
    
    const nextSentence = nextSentenceToPlayRef.current;
    const chunks = audioQueueRef.current.get(nextSentence);
    
    if (!chunks || chunks.length === 0) return;
    
    isPlayingRef.current = true;
    
    try {
      // Play all chunks for this sentence
      for (const chunk of chunks) {
        await playAudioBuffer(chunk);
        onAudioResponse?.(chunk);
      }
      
      // Remove played sentence from queue
      audioQueueRef.current.delete(nextSentence);
      nextSentenceToPlayRef.current++;
      
      isPlayingRef.current = false;
      
      // Try to play next sentence
      playQueuedAudio();
    } catch (error) {
      console.error('Failed to play queued audio:', error);
      isPlayingRef.current = false;
    }
  }, [playAudioBuffer, onAudioResponse]);

  // Play audio response (legacy method for compatibility)
  const playAudio = useCallback(async (audioData: ArrayBuffer) => {
    await playAudioBuffer(audioData);
  }, [playAudioBuffer]);

  return {
    isConnected,
    isCallActive,
    callId,
    startCall,
    endCall,
    playAudio,
  };
}
