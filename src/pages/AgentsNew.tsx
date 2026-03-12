import { useState, useEffect } from "react";
import { Bot, Plus, MoreVertical, Pencil, Trash2, Phone, MessageSquare, Settings2 } from "lucide-react";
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
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchAgents();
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
        toast({ title: "Agent created", description: `${newAgent.name} is now active.` });
        e.currentTarget.reset();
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
                  <Select name="language" defaultValue="en-US" required>
                    <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="en-GB">English (UK)</SelectItem>
                      <SelectItem value="en-IN">English (India)</SelectItem>
                      <SelectItem value="hi-IN">Hindi</SelectItem>
                      <SelectItem value="ta-IN">Tamil</SelectItem>
                      <SelectItem value="te-IN">Telugu</SelectItem>
                      <SelectItem value="es-ES">Spanish</SelectItem>
                      <SelectItem value="fr-FR">French</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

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
                    <DropdownMenuItem>
                      <Settings2 className="mr-2 h-3 w-3" /> Configure
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Phone className="mr-2 h-3 w-3" /> Test Call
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
    </div>
  );
}
