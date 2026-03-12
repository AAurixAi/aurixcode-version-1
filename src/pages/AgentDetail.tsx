import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Phone, Play, Zap, Clock, DollarSign, Copy, Check, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  voiceProvider?: string;
  voiceName?: string;
  voiceLang?: string;
}

export default function AgentDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const agentId = searchParams.get("id");
  const { toast } = useToast();
  
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [webhookCopied, setWebhookCopied] = useState(false);
  
  // Editable fields
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(150);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [greeting, setGreeting] = useState("");
  
  // Outbound call
  const [phoneNumber, setPhoneNumber] = useState("");
  const [calling, setCalling] = useState(false);
  
  // Phone verification
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);
  const [verifyNumber, setVerifyNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verifying, setVerifying] = useState(false);
  
  // Mock metrics (replace with real data later)
  const [metrics] = useState({
    avgLatency: 1.2,
    avgCost: 0.003,
    totalCalls: 0,
    successRate: 98.5
  });

  useEffect(() => {
    if (agentId) {
      fetchAgent();
    }
  }, [agentId]);

  const fetchAgent = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`http://localhost:3001/api/agents/${agentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAgent(data);
        setTemperature(data.temperature || 0.7);
        setMaxTokens(data.maxTokens || 150);
        setSystemPrompt(data.systemPrompt || "");
        setGreeting(data.greeting || "");
      }
    } catch (error) {
      console.error('Failed to fetch agent:', error);
      toast({ title: "Error", description: "Failed to load agent", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const saveAdvancedSettings = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`http://localhost:3001/api/agents/${agentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          systemPrompt,
          greeting,
          temperature,
          maxTokens
        })
      });

      if (response.ok) {
        const updatedAgent = await response.json();
        setAgent(updatedAgent);
        toast({ 
          title: "Settings Saved!", 
          description: "Your agent configuration has been updated" 
        });
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast({ 
        title: "Error", 
        description: "Failed to save settings", 
        variant: "destructive" 
      });
    }
  };

  const copyToClipboard = (text: string, setCopiedState: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2000);
  };

  const makeOutboundCall = async () => {
    if (!phoneNumber.trim()) {
      toast({ title: "Error", description: "Please enter a phone number", variant: "destructive" });
      return;
    }

    // Validate phone number format (basic validation)
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    if (cleanNumber.length < 10) {
      toast({ title: "Error", description: "Please enter a valid phone number", variant: "destructive" });
      return;
    }

    setCalling(true);
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/twilio/call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          to: phoneNumber,
          agentId: agent?.id
        })
      });

      if (response.ok) {
        const data = await response.json();
        toast({ 
          title: "Call Initiated!", 
          description: `Calling ${phoneNumber}... Answer your phone!` 
        });
        setPhoneNumber(""); // Clear input
      } else {
        const error = await response.json();
        console.log('Call error response:', error); // Debug log
        
        // Check if it's an unverified number error (multiple possible messages)
        const errorMsg = error.error || '';
        const isUnverified = errorMsg.toLowerCase().includes('unverified') || 
                           errorMsg.toLowerCase().includes('verified') ||
                           errorMsg.toLowerCase().includes('trial');
        
        if (isUnverified) {
          console.log('Detected unverified number, opening dialog');
          setVerifyNumber(phoneNumber);
          setShowVerifyDialog(true);
        } else {
          toast({ 
            title: "Call Failed", 
            description: error.error || "Failed to initiate call", 
            variant: "destructive" 
          });
        }
      }
    } catch (error) {
      console.error('Call error:', error);
      toast({ 
        title: "Error", 
        description: "Failed to connect to Twilio service", 
        variant: "destructive" 
      });
    } finally {
      setCalling(false);
    }
  };

  const sendVerificationCode = async () => {
    if (!verifyNumber.trim()) {
      toast({ title: "Error", description: "Please enter a phone number", variant: "destructive" });
      return;
    }

    setVerifying(true);
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/twilio/verify/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          phoneNumber: verifyNumber
        })
      });

      if (response.ok) {
        setVerificationSent(true);
        toast({ 
          title: "Verification Sent!", 
          description: "Check your phone for a call or SMS with the code" 
        });
      } else {
        const error = await response.json();
        toast({ 
          title: "Failed to Send", 
          description: error.error || "Could not send verification code", 
          variant: "destructive" 
        });
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast({ 
        title: "Error", 
        description: "Failed to send verification code", 
        variant: "destructive" 
      });
    } finally {
      setVerifying(false);
    }
  };

  const verifyPhoneNumber = async () => {
    if (!verificationCode.trim()) {
      toast({ title: "Error", description: "Please enter the verification code", variant: "destructive" });
      return;
    }

    setVerifying(true);
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/twilio/verify/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          phoneNumber: verifyNumber,
          code: verificationCode
        })
      });

      if (response.ok) {
        toast({ 
          title: "Number Verified!", 
          description: "You can now make calls to this number" 
        });
        setShowVerifyDialog(false);
        setVerificationSent(false);
        setVerificationCode("");
        
        // Auto-fill the verified number
        setPhoneNumber(verifyNumber);
        setVerifyNumber("");
      } else {
        const error = await response.json();
        toast({ 
          title: "Verification Failed", 
          description: error.error || "Invalid verification code", 
          variant: "destructive" 
        });
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast({ 
        title: "Error", 
        description: "Failed to verify phone number", 
        variant: "destructive" 
      });
    } finally {
      setVerifying(false);
    }
  };

  const webhookUrl = `https://eulogistic-jarrett-disprovable.ngrok-free.dev/api/twilio/voice?agentId=${agentId}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading agent...</div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-muted-foreground mb-4">Agent not found</p>
        <Button onClick={() => navigate("/agents")}>Back to Agents</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/agents")}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{agent.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {agent.voiceModel} • {agent.language}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Play className="mr-2 h-4 w-4" />
                Test Agent
              </Button>
              <Button className="gradient-accent text-primary-foreground" size="sm">
                <Phone className="mr-2 h-4 w-4" />
                Make Call
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Bar */}
      <div className="border-b bg-card/30">
        <div className="container mx-auto px-6 py-4">
          <div className="grid grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Zap className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Avg Latency</p>
                <p className="text-lg font-semibold text-foreground">{metrics.avgLatency}s</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <DollarSign className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Avg Cost</p>
                <p className="text-lg font-semibold text-foreground">${metrics.avgCost}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Phone className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Calls</p>
                <p className="text-lg font-semibold text-foreground">{agent.totalCalls || 0}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Clock className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Success Rate</p>
                <p className="text-lg font-semibold text-foreground">{metrics.successRate}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-6">
        <Tabs defaultValue="model" className="space-y-6">
          <TabsList className="bg-card border">
            <TabsTrigger value="model">Model</TabsTrigger>
            <TabsTrigger value="voice">Voice</TabsTrigger>
            <TabsTrigger value="phone">Phone</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="test">Test</TabsTrigger>
          </TabsList>

          {/* Model Tab */}
          <TabsContent value="model" className="space-y-6">
            <Card className="p-6 bg-card border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Model Configuration</h3>
              
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Provider</Label>
                    <Select defaultValue="groq">
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="groq">Groq (Free & Fast)</SelectItem>
                        <SelectItem value="openrouter">OpenRouter</SelectItem>
                        <SelectItem value="openai">OpenAI</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Model</Label>
                    <Select defaultValue="llama-3.3-70b">
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="llama-3.3-70b">Llama 3.3 70B</SelectItem>
                        <SelectItem value="llama-3.1-8b">Llama 3.1 8B</SelectItem>
                        <SelectItem value="mixtral-8x7b">Mixtral 8x7B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Temperature</Label>
                    <span className="text-sm text-muted-foreground">{temperature}</span>
                  </div>
                  <Slider
                    value={[temperature]}
                    onValueChange={(val) => setTemperature(val[0])}
                    min={0}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                  <p className="text-xs text-muted-foreground">
                    Lower = more focused, Higher = more creative
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Max Tokens</Label>
                  <Input
                    type="number"
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                    min={50}
                    max={500}
                    className="bg-secondary border-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum length of AI responses (50-500)
                  </p>
                </div>

                <Button className="w-full gradient-accent text-primary-foreground">
                  Save Model Settings
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Voice Tab */}
          <TabsContent value="voice" className="space-y-6">
            <Card className="p-6 bg-card border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Voice Configuration</h3>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label>Voice Provider</Label>
                  <Select defaultValue={agent.voiceProvider || "gtts"}>
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gtts">🌐 gTTS (Server) - Natural</SelectItem>
                      <SelectItem value="browser">🎙️ Browser Voices</SelectItem>
                      <SelectItem value="elevenlabs">🎵 ElevenLabs (Premium)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Voice Model</Label>
                  <Select defaultValue={agent.voiceModel}>
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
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
                  <Label>Language</Label>
                  <Select defaultValue={agent.language}>
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-IN">English (India)</SelectItem>
                      <SelectItem value="hi-IN">Hindi (हिन्दी)</SelectItem>
                      <SelectItem value="ta-IN">Tamil (தமிழ்)</SelectItem>
                      <SelectItem value="te-IN">Telugu (తెలుగు)</SelectItem>
                      <SelectItem value="bn-IN">Bengali (বাংলা)</SelectItem>
                      <SelectItem value="mr-IN">Marathi (मराठी)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button variant="outline" className="w-full">
                  🔊 Preview Voice
                </Button>

                <Button className="w-full gradient-accent text-primary-foreground">
                  Save Voice Settings
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Phone Tab */}
          <TabsContent value="phone" className="space-y-6">
            <Card className="p-6 bg-card border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Phone Integration</h3>
              
              <div className="space-y-6">
                <div className="p-4 bg-secondary/50 rounded-lg">
                  <p className="text-sm font-medium text-foreground mb-2">Your Phone Number</p>
                  <p className="text-2xl font-bold text-primary">+1 (318) 569-8484</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Twilio number ready to receive calls
                  </p>
                </div>

                {/* Outbound Call Section */}
                <div className="p-4 bg-gradient-to-r from-primary/10 to-purple-500/10 border border-primary/20 rounded-lg">
                  <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Phone className="h-4 w-4 text-primary" />
                    Test Call - Call Your Phone
                  </h4>
                  <p className="text-xs text-muted-foreground mb-4">
                    Enter your phone number and we'll call you to test this agent
                  </p>
                  
                  <div className="flex gap-2">
                    <Input
                      type="tel"
                      placeholder="+1 234 567 8900"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="bg-secondary border-border flex-1"
                      disabled={calling}
                    />
                    <Button
                      onClick={makeOutboundCall}
                      disabled={calling || !phoneNumber.trim()}
                      className="gradient-accent text-primary-foreground min-w-[120px]"
                    >
                      {calling ? (
                        <>
                          <Clock className="mr-2 h-4 w-4 animate-spin" />
                          Calling...
                        </>
                      ) : (
                        <>
                          <Phone className="mr-2 h-4 w-4" />
                          Call Me
                        </>
                      )}
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-muted-foreground">
                      💡 Include country code (e.g., +1 for US, +91 for India)
                    </p>
                    <Button
                      variant="link"
                      size="sm"
                      className="text-xs h-auto p-0"
                      onClick={() => setShowVerifyDialog(true)}
                    >
                      <Shield className="mr-1 h-3 w-3" />
                      Verify Number
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Agent ID</Label>
                  <div className="flex gap-2">
                    <Input
                      value={agent.id}
                      readOnly
                      className="bg-secondary border-border font-mono text-sm"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(agent.id, setCopied)}
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Webhook URL (for Twilio)</Label>
                  <div className="flex gap-2">
                    <Input
                      value={webhookUrl}
                      readOnly
                      className="bg-secondary border-border font-mono text-xs"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(webhookUrl, setWebhookCopied)}
                    >
                      {webhookCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Configure this URL in your Twilio console under Voice Configuration
                  </p>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-sm font-medium text-foreground mb-2">📞 Setup Instructions</p>
                  <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Go to Twilio Console → Phone Numbers</li>
                    <li>Click on your number: (318) 569-8484</li>
                    <li>Scroll to "Voice Configuration"</li>
                    <li>Paste the webhook URL above</li>
                    <li>Set HTTP method to POST</li>
                    <li>Click Save</li>
                  </ol>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-6">
            <Card className="p-6 bg-card border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Advanced Settings</h3>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>System Prompt</Label>
                    <Button variant="ghost" size="sm" className="text-xs">
                      ✨ Generate with AI
                    </Button>
                  </div>
                  <Textarea
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    rows={8}
                    className="bg-secondary border-border font-mono text-sm"
                    placeholder="You are a helpful assistant..."
                  />
                  <p className="text-xs text-muted-foreground">
                    Define the agent's personality, role, and behavior
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>First Message</Label>
                  <Input
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value)}
                    className="bg-secondary border-border"
                    placeholder="Hello! How can I help you today?"
                  />
                  <p className="text-xs text-muted-foreground">
                    The first thing the agent says when answering a call
                  </p>
                </div>

                <Button onClick={saveAdvancedSettings} className="w-full gradient-accent text-primary-foreground">
                  Save Advanced Settings
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Test Tab */}
          <TabsContent value="test" className="space-y-6">
            <Card className="p-6 bg-card border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Test Your Agent</h3>
              
              <div className="space-y-6">
                <div className="p-8 bg-secondary/20 rounded-lg text-center">
                  <div className="mx-auto h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                    <Phone className="h-10 w-10 text-primary" />
                  </div>
                  <h4 className="text-lg font-semibold text-foreground mb-2">Ready to Test</h4>
                  <p className="text-sm text-muted-foreground mb-6">
                    Start a voice call or text chat to test your agent
                  </p>
                  
                  <div className="flex gap-3 justify-center">
                    <Button className="gradient-accent text-primary-foreground">
                      <Phone className="mr-2 h-4 w-4" />
                      Voice Call
                    </Button>
                    <Button variant="outline">
                      <Play className="mr-2 h-4 w-4" />
                      Text Chat
                    </Button>
                  </div>
                </div>

                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <p className="text-sm font-medium text-foreground mb-2">💡 Testing Tips</p>
                  <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Test in a quiet environment for best speech recognition</li>
                    <li>Speak clearly and naturally</li>
                    <li>Try different scenarios to test agent responses</li>
                    <li>Check the conversation history below</li>
                  </ul>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Phone Verification Dialog - Trial Account Friendly */}
      <Dialog open={showVerifyDialog} onOpenChange={setShowVerifyDialog}>
        <DialogContent className="bg-card border max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Verify Phone Number
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <p className="text-sm font-medium text-foreground mb-2">
                📞 Trial Account Limitation
              </p>
              <p className="text-sm text-muted-foreground">
                Twilio trial accounts require manual verification through their console. This takes just 2 minutes!
              </p>
            </div>

            <div className="space-y-2">
              <Label>Phone Number to Verify</Label>
              <div className="flex gap-2">
                <Input
                  type="tel"
                  value={verifyNumber}
                  readOnly
                  className="bg-secondary border-border font-mono flex-1"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    navigator.clipboard.writeText(verifyNumber);
                    toast({ title: "Copied!", description: "Phone number copied to clipboard" });
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Click copy button to copy the number
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-foreground font-medium">
                Quick Verification Steps:
              </p>
              <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside pl-2">
                <li>Click the button below to open Twilio Console</li>
                <li>Click the red <strong className="text-foreground">"+"</strong> button</li>
                <li>Paste your phone number (copied above)</li>
                <li>Choose <strong className="text-foreground">"Call me"</strong> or <strong className="text-foreground">"Text me"</strong></li>
                <li>Enter the 6-digit code you receive</li>
                <li>Come back here and try calling again! ✅</li>
              </ol>
            </div>

            <Button
              onClick={() => window.open('https://console.twilio.com/us1/develop/phone-numbers/manage/verified', '_blank')}
              className="w-full gradient-accent text-primary-foreground"
            >
              <Shield className="mr-2 h-4 w-4" />
              Open Twilio Console
            </Button>

            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">💡 Tip:</strong> Once verified, you can call this number unlimited times. You can verify up to 10 numbers on a trial account.
              </p>
            </div>

            <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">🚀 Want automatic verification?</strong> Upgrade your Twilio account ($20 minimum) to call any number without verification.{' '}
                <a 
                  href="https://console.twilio.com/billing" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary underline font-medium"
                >
                  Upgrade Now
                </a>
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
