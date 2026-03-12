import { useState, useRef, useEffect } from "react";
import { Send, User, Sparkles, Wand2, Copy, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agentConfig?: any;
}

interface AgentSuggestion {
  name: string;
  description: string;
  systemPrompt: string;
  businessType: string;
  language: string;
  voiceModel: string;
  temperature: number;
}

export default function Shoran() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hi! I'm **Shoran**, your AI Agent Composer. I help you create powerful voice agents through natural conversation.

I can help you:
**Design agent personalities** - Tell me about your business and I'll create the perfect agent
**Write system prompts** - I'll craft engaging, effective prompts for any use case  
**Configure settings** - Voice, language, temperature, and more
**Build workflows** - Complex multi-step agent behaviors
**Optimize performance** - Fine-tune your agents for better results

**What kind of voice agent would you like to create today?**`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedAgent, setGeneratedAgent] = useState<AgentSuggestion | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/shoran/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: input,
          conversationHistory: messages.slice(-10) // Last 10 messages for context
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          timestamp: new Date(),
          agentConfig: data.agentConfig
        };

        setMessages(prev => [...prev, assistantMessage]);

        // If agent config was generated, set it
        if (data.agentConfig) {
          setGeneratedAgent(data.agentConfig);
        }
      } else {
        throw new Error('Failed to get response from Shoran');
      }
    } catch (error) {
      console.error('Shoran chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const createAgent = async () => {
    if (!generatedAgent) return;

    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/agents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(generatedAgent)
      });

      if (response.ok) {
        toast({
          title: "Agent Created!",
          description: `${generatedAgent.name} has been created successfully.`
        });
        setGeneratedAgent(null);
      } else {
        throw new Error('Failed to create agent');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create agent. Please try again.",
        variant: "destructive"
      });
    }
  };

  const copyConfig = () => {
    if (generatedAgent) {
      navigator.clipboard.writeText(JSON.stringify(generatedAgent, null, 2));
      toast({
        title: "Copied!",
        description: "Agent configuration copied to clipboard."
      });
    }
  };

  const formatMessage = (content: string) => {
    // Simple markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')

      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => `<p class="mb-2">${line}</p>`)
      .join('');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Sparkles className="h-8 w-8 text-primary" />
                <div className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Shoran AI Composer</h1>
                <p className="text-sm text-muted-foreground">Your intelligent agent building assistant</p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              <Wand2 className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <Card className="h-[600px] flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Sparkles className="h-4 w-4 text-primary" />
                        </div>
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-2 ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground ml-auto'
                          : 'bg-secondary text-secondary-foreground'
                      }`}
                    >
                      <div
                        className="text-sm"
                        dangerouslySetInnerHTML={{
                          __html: formatMessage(message.content)
                        }}
                      />
                      <div className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                    {message.role === 'user' && (
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                          <User className="h-4 w-4" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3 justify-start">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                      </div>
                    </div>
                    <div className="bg-secondary text-secondary-foreground rounded-lg px-4 py-2">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-sm">Shoran is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Describe the agent you want to create..."
                    className="flex-1"
                    disabled={loading}
                  />
                  <Button onClick={handleSend} disabled={loading || !input.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Agent Preview */}
          <div className="space-y-6">
            {generatedAgent && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground">Generated Agent</h3>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    Ready to Create
                  </Badge>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground">Name</label>
                    <p className="text-sm text-muted-foreground mt-1">{generatedAgent.name}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground">Description</label>
                    <p className="text-sm text-muted-foreground mt-1">{generatedAgent.description}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground">Business Type</label>
                    <p className="text-sm text-muted-foreground mt-1">{generatedAgent.businessType}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground">System Prompt</label>
                    <Textarea
                      value={generatedAgent.systemPrompt}
                      readOnly
                      className="mt-1 text-xs"
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">Language</label>
                      <p className="text-sm text-muted-foreground mt-1">{generatedAgent.language}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">Voice</label>
                      <p className="text-sm text-muted-foreground mt-1">{generatedAgent.voiceModel}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-foreground">Temperature</label>
                    <p className="text-sm text-muted-foreground mt-1">{generatedAgent.temperature}</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <Button onClick={createAgent} className="flex-1">
                    <Save className="h-4 w-4 mr-2" />
                    Create Agent
                  </Button>
                  <Button variant="outline" onClick={copyConfig}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Quick Start</h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setInput("Create a customer support agent for an e-commerce store")}
                >
                  E-commerce Support Agent
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setInput("Build a restaurant reservation agent")}
                >
                  Restaurant Booking Agent
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setInput("Design a healthcare appointment scheduler")}
                >
                  Healthcare Scheduler
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setInput("Create a real estate lead qualification agent")}
                >
                  Real Estate Agent
                </Button>
              </div>
            </Card>

            {/* Tips */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Tips</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• Be specific about your business and use case</p>
                <p>• Mention the tone and personality you want</p>
                <p>• Include any specific features or workflows</p>
                <p>• Ask for optimizations and improvements</p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}