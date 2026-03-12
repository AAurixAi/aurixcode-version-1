import { Calendar, MessageSquare, UserPlus, Mail, Database, ArrowRight, Zap, Plus, Settings, Trash2, Play, Workflow } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface Automation {
  id: string;
  name: string;
  description: string;
  trigger: string;
  action: string;
  config?: any;
  enabled: boolean;
  createdAt: string;
  _count?: {
    executions: number;
  };
}

const triggerOptions = [
  { value: "call_started", label: "Call Started", description: "When a voice call begins" },
  { value: "call_ended", label: "Call Ended", description: "When a voice call completes" },
  { value: "appointment_requested", label: "Appointment Requested", description: "When caller asks for appointment" },
  { value: "lead_qualified", label: "Lead Qualified", description: "When caller shows buying intent" },
  { value: "keyword_detected", label: "Keyword Detected", description: "When specific words are mentioned" },
];

const actionOptions = [
  { value: "webhook", label: "Send Webhook", description: "POST data to external URL", icon: Zap },
  { value: "email", label: "Send Email", description: "Send email notification", icon: Mail },
  { value: "sms", label: "Send SMS", description: "Send SMS message", icon: MessageSquare },
  { value: "create_calendar", label: "Create Calendar Event", description: "Book appointment", icon: Calendar },
  { value: "save_to_db", label: "Save to Database", description: "Log data to database", icon: Database },
  { value: "create_lead", label: "Create CRM Lead", description: "Add to CRM system", icon: UserPlus },
];

export default function Automations() {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTrigger, setSelectedTrigger] = useState("");
  const [selectedAction, setSelectedAction] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();

  // Fetch automations
  const fetchAutomations = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch('http://localhost:3001/api/automations', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (res.ok) {
        const data = await res.json();
        setAutomations(data);
      }
    } catch (error) {
      console.error('Failed to fetch automations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutomations();
  }, []);

  // Create automation
  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const config: any = {};
    
    // Build config based on action type
    if (selectedAction === 'webhook') {
      config.url = formData.get('webhookUrl');
      config.method = 'POST';
    } else if (selectedAction === 'email') {
      config.to = formData.get('emailTo');
      config.subject = formData.get('emailSubject');
      config.template = formData.get('emailTemplate');
    } else if (selectedAction === 'sms') {
      config.to = formData.get('smsTo');
      config.message = formData.get('smsMessage');
    } else if (selectedAction === 'create_calendar') {
      config.calendarId = formData.get('calendarId');
      config.duration = parseInt(formData.get('duration') as string) || 30;
    }

    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch('http://localhost:3001/api/automations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.get('name'),
          description: formData.get('description'),
          trigger: selectedTrigger,
          action: selectedAction,
          config,
        }),
      });

      if (res.ok) {
        toast({ title: "Automation created successfully" });
        setIsCreateOpen(false);
        fetchAutomations();
        e.currentTarget.reset();
        setSelectedTrigger("");
        setSelectedAction("");
      } else {
        const error = await res.json();
        toast({ title: "Failed to create automation", description: error.error, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error creating automation", variant: "destructive" });
    }
  };

  // Toggle automation
  const handleToggle = async (id: string) => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`http://localhost:3001/api/automations/${id}/toggle`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        fetchAutomations();
        toast({ title: "Automation updated" });
      }
    } catch (error) {
      toast({ title: "Failed to toggle automation", variant: "destructive" });
    }
  };

  // Delete automation
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this automation?')) return;

    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`http://localhost:3001/api/automations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        fetchAutomations();
        toast({ title: "Automation deleted" });
      }
    } catch (error) {
      toast({ title: "Failed to delete automation", variant: "destructive" });
    }
  };

  // Test automation
  const handleTest = async (id: string) => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`http://localhost:3001/api/automations/${id}/test`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        const result = await res.json();
        toast({ 
          title: "Automation tested successfully", 
          description: "Check server logs for details" 
        });
      } else {
        const error = await res.json();
        toast({ 
          title: "Test failed", 
          description: error.error, 
          variant: "destructive" 
        });
      }
    } catch (error) {
      toast({ title: "Failed to test automation", variant: "destructive" });
    }
  };

  const getActionIcon = (action: string) => {
    const option = actionOptions.find(o => o.value === action);
    return option?.icon || Zap;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading automations...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Automations</h1>
          <p className="text-sm text-muted-foreground mt-1">Connect AI agents to automated workflows</p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => toast({ 
              title: "Coming Soon!", 
              description: "Visual workflow builder is under development" 
            })}
            className="gap-2"
          >
            <Workflow className="h-4 w-4" />
            Visual Builder
            <span className="ml-1 text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">Soon</span>
          </Button>
          
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Automation
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Automation</DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input 
                  name="name" 
                  placeholder="e.g., Send appointment confirmation" 
                  required 
                  className="bg-secondary border-border"
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea 
                  name="description" 
                  placeholder="What does this automation do?" 
                  className="bg-secondary border-border"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Trigger *</Label>
                <Select name="trigger" value={selectedTrigger} onValueChange={setSelectedTrigger} required>
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue placeholder="When should this run?" />
                  </SelectTrigger>
                  <SelectContent>
                    {triggerOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label} - {opt.description}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Action *</Label>
                <Select name="action" value={selectedAction} onValueChange={setSelectedAction} required>
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue placeholder="What should happen?" />
                  </SelectTrigger>
                  <SelectContent>
                    {actionOptions.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label} - {opt.description}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Action-specific configuration */}
              {selectedAction === 'webhook' && (
                <div className="space-y-2">
                  <Label>Webhook URL *</Label>
                  <Input 
                    name="webhookUrl" 
                    type="url"
                    placeholder="https://your-api.com/webhook" 
                    required 
                    className="bg-secondary border-border"
                  />
                  <p className="text-xs text-muted-foreground">Call data will be POSTed to this URL</p>
                </div>
              )}

              {selectedAction === 'email' && (
                <>
                  <div className="space-y-2">
                    <Label>Email To *</Label>
                    <Input 
                      name="emailTo" 
                      type="email"
                      placeholder="recipient@example.com" 
                      required 
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Subject *</Label>
                    <Input 
                      name="emailSubject" 
                      placeholder="New call from {{callerPhone}}" 
                      required 
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Template</Label>
                    <Textarea 
                      name="emailTemplate" 
                      placeholder="Use {{callerPhone}}, {{agentName}}, {{duration}} as variables" 
                      className="bg-secondary border-border"
                      rows={3}
                    />
                  </div>
                </>
              )}

              {selectedAction === 'sms' && (
                <>
                  <div className="space-y-2">
                    <Label>Phone Number *</Label>
                    <Input 
                      name="smsTo" 
                      placeholder="+1234567890" 
                      required 
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Message *</Label>
                    <Textarea 
                      name="smsMessage" 
                      placeholder="Use {{callerPhone}}, {{agentName}} as variables" 
                      required 
                      className="bg-secondary border-border"
                      rows={3}
                    />
                  </div>
                </>
              )}

              {selectedAction === 'create_calendar' && (
                <>
                  <div className="space-y-2">
                    <Label>Calendar ID</Label>
                    <Input 
                      name="calendarId" 
                      placeholder="primary" 
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Default Duration (minutes)</Label>
                    <Input 
                      name="duration" 
                      type="number"
                      defaultValue="30"
                      className="bg-secondary border-border"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">Create Automation</Button>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {automations.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-card/50 p-12 text-center">
          <Zap className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No automations yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Create your first automation to connect your AI agents to external systems
          </p>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create First Automation
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {automations.map((auto) => {
            const ActionIcon = getActionIcon(auto.action);
            return (
              <div 
                key={auto.id} 
                className={`rounded-lg border bg-card p-5 transition-all ${auto.enabled ? "glow-accent" : "opacity-60"}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="rounded-lg bg-secondary p-2.5">
                      <ActionIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{auto.name}</h3>
                        {auto._count && auto._count.executions > 0 && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            {auto._count.executions} runs
                          </span>
                        )}
                      </div>
                      {auto.description && (
                        <p className="text-sm text-muted-foreground mt-0.5">{auto.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-3 text-xs flex-wrap">
                        <span className="rounded-md bg-secondary px-2 py-1 text-muted-foreground">
                          {triggerOptions.find(t => t.value === auto.trigger)?.label || auto.trigger}
                        </span>
                        <ArrowRight className="h-3 w-3 text-primary" />
                        <span className="rounded-md bg-secondary px-2 py-1 text-muted-foreground">
                          {actionOptions.find(a => a.value === auto.action)?.label || auto.action}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleTest(auto.id)}
                      className="gap-1"
                    >
                      <Play className="h-3 w-3" />
                      Test
                    </Button>
                    <Switch checked={auto.enabled} onCheckedChange={() => handleToggle(auto.id)} />
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDelete(auto.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
