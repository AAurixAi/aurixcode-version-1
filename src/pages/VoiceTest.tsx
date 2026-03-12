import { useState, useEffect } from 'react';
import { Phone, PhoneOff, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useVoiceSocket } from '@/hooks/useVoiceSocket';
import { useToast } from '@/hooks/use-toast';

interface Agent {
  id: string;
  name: string;
  language: string;
}

export default function VoiceTest() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [messages, setMessages] = useState<Array<{role: string, text: string}>>([]);
  const { toast } = useToast();

  // Fetch agents
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch('http://localhost:3001/api/agents', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setAgents(data);
          if (data.length > 0) {
            setSelectedAgentId(data[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to fetch agents:', error);
      }
    };
    fetchAgents();
  }, []);

  const {
    isConnected,
    isCallActive,
    startCall,
    endCall,
    playAudio,
  } = useVoiceSocket({
    agentId: selectedAgentId,
    onTranscript: (message) => {
      console.log('Transcript:', message);
      setMessages(prev => [...prev, message]);
    },
    onAudioResponse: (audioChunk) => {
      console.log('Audio received');
      playAudio(audioChunk);
    },
    onError: (error) => {
      console.error('Voice error:', error);
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    },
  });

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card className="p-6">
        <h1 className="text-2xl font-bold mb-6">Voice Call Test (Vapi-like)</h1>
        
        <div className="space-y-4">
          {/* Agent Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Agent</label>
            <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an agent" />
              </SelectTrigger>
              <SelectContent>
                {agents.map(agent => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name} ({agent.language})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {agents.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No agents found. Create an agent first in the Agents page.
              </p>
            )}
          </div>

          {/* Connection Status */}
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>

          {/* Call Controls */}
          <div className="flex gap-4">
            {!isCallActive ? (
              <Button
                onClick={startCall}
                disabled={!isConnected || !selectedAgentId}
                className="flex items-center gap-2"
              >
                <Phone className="w-4 h-4" />
                Start Call
              </Button>
            ) : (
              <Button
                onClick={endCall}
                variant="destructive"
                className="flex items-center gap-2"
              >
                <PhoneOff className="w-4 h-4" />
                End Call
              </Button>
            )}
          </div>

          {/* Call Status */}
          {isCallActive && (
            <div className="flex items-center gap-2 text-green-600">
              <Mic className="w-4 h-4 animate-pulse" />
              <span>Call Active - Speak now!</span>
            </div>
          )}

          {/* Messages */}
          <div className="border rounded-lg p-4 h-96 overflow-y-auto space-y-2">
            {messages.length === 0 ? (
              <p className="text-muted-foreground text-center">
                {!selectedAgentId 
                  ? 'Select an agent to begin'
                  : 'Start a call to begin conversation'
                }
              </p>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg ${
                    msg.role === 'agent'
                      ? 'bg-primary/10 ml-8'
                      : 'bg-secondary mr-8'
                  }`}
                >
                  <div className="font-semibold text-sm mb-1">
                    {msg.role === 'agent' ? '🤖 Agent' : '👤 You'}
                  </div>
                  <div>{msg.text}</div>
                </div>
              ))
            )}
          </div>

          {/* Instructions */}
          <div className="text-sm text-muted-foreground space-y-1">
            <p>⚡ ULTRA-FAST MODE ENABLED:</p>
            <p>✅ 100ms audio chunks (Vapi speed)</p>
            <p>✅ 800ms utterance detection</p>
            <p>✅ Instant interim results</p>
            <p>✅ Streaming audio responses</p>
            <p>✅ Max 150 tokens (short answers)</p>
            <p className="text-green-600 font-semibold mt-2">🚀 Expected latency: 0.5-1 second!</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
