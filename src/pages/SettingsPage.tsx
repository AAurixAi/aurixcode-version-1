import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Eye, EyeOff, Mail, CheckCircle2, XCircle, Loader2, LogOut } from "lucide-react";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [showKey, setShowKey] = useState(false);
  const [members] = useState([
    { id: 1, name: "John Doe", email: "john@example.com", role: "Owner" },
    { id: 2, name: "Jane Smith", email: "jane@example.com", role: "Admin" },
  ]);

  // Gmail OAuth state
  const [gmailStatus, setGmailStatus] = useState<{
    connected: boolean;
    email: string | null;
    hasCredentials: boolean;
    loading: boolean;
  }>({
    connected: false,
    email: null,
    hasCredentials: false,
    loading: true,
  });
  const [testEmailLoading, setTestEmailLoading] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  
  // Google OAuth credentials
  const [showCredentialsForm, setShowCredentialsForm] = useState(false);
  const [googleClientId, setGoogleClientId] = useState("");
  const [googleClientSecret, setGoogleClientSecret] = useState("");
  const [savingCredentials, setSavingCredentials] = useState(false);

  // Check for OAuth callback success/error
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gmailParam = params.get('gmail');
    const emailParam = params.get('email');

    if (gmailParam === 'connected' && emailParam) {
      toast({
        title: "Gmail Connected!",
        description: `Successfully connected ${emailParam}`,
      });
      // Clean up URL
      window.history.replaceState({}, '', '/settings');
      fetchGmailStatus();
    } else if (gmailParam === 'error') {
      toast({
        title: "Connection Failed",
        description: "Failed to connect Gmail. Please try again.",
        variant: "destructive",
      });
      window.history.replaceState({}, '', '/settings');
    }
  }, []);

  // Fetch Gmail connection status
  useEffect(() => {
    fetchGmailStatus();
  }, []);

  const fetchGmailStatus = async () => {
    try {
      const response = await api.getGmailStatus();
      setGmailStatus({
        connected: response.connected,
        email: response.email,
        hasCredentials: response.hasCredentials,
        loading: false,
      });
      setShowCredentialsForm(!response.hasCredentials);
    } catch (error) {
      console.error('Failed to fetch Gmail status:', error);
      setGmailStatus(prev => ({ ...prev, loading: false }));
    }
  };

  const saveGoogleCredentials = async () => {
    if (!googleClientId || !googleClientSecret) {
      toast({
        title: "Error",
        description: "Please enter both Client ID and Secret",
        variant: "destructive",
      });
      return;
    }

    setSavingCredentials(true);
    try {
      await api.saveGoogleCredentials(googleClientId, googleClientSecret);
      toast({
        title: "Credentials Saved!",
        description: "You can now connect your Gmail account",
      });
      setShowCredentialsForm(false);
      setGmailStatus(prev => ({ ...prev, hasCredentials: true }));
      setGoogleClientId("");
      setGoogleClientSecret("");
    } catch (error: any) {
      toast({
        title: "Failed to Save",
        description: error.message || "Failed to save credentials",
        variant: "destructive",
      });
    } finally {
      setSavingCredentials(false);
    }
  };

  const connectGmail = async () => {
    try {
      setGmailStatus(prev => ({ ...prev, loading: true }));
      const response = await api.getGmailAuthUrl();
      
      if (response && response.authUrl) {
        // Open OAuth popup
        window.location.href = response.authUrl;
      } else {
        throw new Error('No auth URL received');
      }
    } catch (error: any) {
      console.error('Gmail connection error:', error);
      setGmailStatus(prev => ({ ...prev, loading: false }));
      toast({
        title: "Error",
        description: error.message || "Failed to initiate Gmail connection",
        variant: "destructive",
      });
    }
  };

  const disconnectGmail = async () => {
    try {
      await api.disconnectGmail();
      setGmailStatus({
        connected: false,
        email: null,
        loading: false,
      });
      toast({
        title: "Gmail Disconnected",
        description: "Your Gmail account has been disconnected",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to disconnect Gmail",
        variant: "destructive",
      });
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail) {
      toast({
        title: "Error",
        description: "Please enter a recipient email",
        variant: "destructive",
      });
      return;
    }

    setTestEmailLoading(true);
    try {
      await api.sendGmailTest(testEmail);
      toast({
        title: "Test Email Sent!",
        description: `Check ${testEmail} for the test email`,
      });
      setTestEmail("");
    } catch (error: any) {
      toast({
        title: "Failed to Send",
        description: error.message || "Failed to send test email",
        variant: "destructive",
      });
    } finally {
      setTestEmailLoading(false);
    }
  };

  const save = () => toast({ title: "Settings saved" });

  const handleLogout = () => {
    api.clearToken();
    navigate('/login');
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Configure your platform</p>
        </div>
        <Button
          variant="outline"
          onClick={handleLogout}
          className="text-destructive hover:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>

      <Tabs defaultValue="gmail" className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="gmail">Gmail</TabsTrigger>
          <TabsTrigger value="telephony">Telephony</TabsTrigger>
          <TabsTrigger value="api">API Keys</TabsTrigger>
          <TabsTrigger value="voice">Voice Provider</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
        </TabsList>

        <TabsContent value="gmail">
          <div className="rounded-lg border bg-card p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Gmail Integration</h3>
              <p className="text-sm text-muted-foreground">
                Connect your Gmail account to send emails from automations
              </p>
            </div>

            {gmailStatus.loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : !gmailStatus.hasCredentials || showCredentialsForm ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <p className="text-sm text-foreground mb-2">
                    <strong>Step 1:</strong> Set up your Google OAuth credentials
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Create a Google Cloud project and get your OAuth Client ID and Secret.{" "}
                    <a 
                      href="https://console.cloud.google.com/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline"
                    >
                      Go to Google Cloud Console →
                    </a>
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label>Google Client ID</Label>
                    <Input
                      type="text"
                      placeholder="132549830126-xxxxx.apps.googleusercontent.com"
                      value={googleClientId}
                      onChange={(e) => setGoogleClientId(e.target.value)}
                      className="bg-secondary border-border font-mono text-sm"
                    />
                  </div>

                  <div>
                    <Label>Google Client Secret</Label>
                    <Input
                      type="password"
                      placeholder="GOCSPX-xxxxxxxxxxxxx"
                      value={googleClientSecret}
                      onChange={(e) => setGoogleClientSecret(e.target.value)}
                      className="bg-secondary border-border font-mono text-sm"
                    />
                  </div>

                  <Button
                    onClick={saveGoogleCredentials}
                    disabled={savingCredentials}
                    className="gradient-accent text-primary-foreground w-full"
                  >
                    {savingCredentials ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Credentials"
                    )}
                  </Button>
                </div>

                <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <p className="text-xs text-foreground">
                    <strong>Important:</strong> Add this redirect URI in your Google Cloud Console:<br />
                    <code className="text-xs bg-black/20 px-2 py-1 rounded mt-1 inline-block">
                      http://localhost:3001/api/gmail/callback
                    </code>
                  </p>
                </div>
              </div>
            ) : gmailStatus.connected ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Gmail Connected</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {gmailStatus.email}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={disconnectGmail}
                    className="text-destructive hover:text-destructive"
                  >
                    Disconnect
                  </Button>
                </div>

                <div className="space-y-3">
                  <Label>Send Test Email</Label>
                  <div className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="recipient@example.com"
                      value={testEmail}
                      onChange={(e) => setTestEmail(e.target.value)}
                      className="bg-secondary border-border"
                    />
                    <Button
                      onClick={sendTestEmail}
                      disabled={testEmailLoading}
                      className="gradient-accent text-primary-foreground"
                    >
                      {testEmailLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Mail className="mr-2 h-4 w-4" />
                          Send Test
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Send a test email to verify your Gmail connection is working
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <p className="text-sm text-foreground">
                    <strong>How it works:</strong> Your automations will now send emails from{" "}
                    <span className="font-mono text-xs">{gmailStatus.email}</span>. You can send up to 500 emails per day.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <XCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Gmail Not Connected</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Connect your Gmail account to send emails from automations
                    </p>
                  </div>
                </div>

                <Button
                  onClick={connectGmail}
                  className="gradient-accent text-primary-foreground w-full sm:w-auto"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Connect Gmail
                </Button>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">Benefits:</p>
                  <ul className="list-disc list-inside space-y-1 ml-2">
                    <li>Send emails from your own Gmail address</li>
                    <li>No need to manage SMTP credentials</li>
                    <li>Secure OAuth 2.0 authentication</li>
                    <li>Send up to 500 emails per day</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="telephony">
          <div className="rounded-lg border bg-card p-5 space-y-4">
            <div className="space-y-2">
              <Label>Telephony Provider</Label>
              <Select defaultValue="twilio">
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="twilio">Twilio</SelectItem>
                  <SelectItem value="vonage">Vonage</SelectItem>
                  <SelectItem value="telnyx">Telnyx</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account SID</Label>
              <Input placeholder="AC..." className="bg-secondary border-border" />
            </div>
            <div className="space-y-2">
              <Label>Auth Token</Label>
              <Input type="password" placeholder="••••••••" className="bg-secondary border-border" />
            </div>
            <Button onClick={save} className="gradient-accent text-primary-foreground">Save Changes</Button>
          </div>
        </TabsContent>

        <TabsContent value="api">
          <div className="rounded-lg border bg-card p-5 space-y-4">
            <div className="space-y-2">
              <Label>API Key</Label>
              <div className="flex gap-2">
                <Input
                  type={showKey ? "text" : "password"}
                  value="sk-aurix-xxxxxxxxxxxxxxxxxxxx"
                  readOnly
                  className="bg-secondary border-border"
                />
                <Button variant="outline" size="icon" onClick={() => setShowKey(!showKey)}>
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <Button variant="outline">Regenerate Key</Button>
          </div>
        </TabsContent>

        <TabsContent value="voice">
          <div className="rounded-lg border bg-card p-5 space-y-4">
            <div className="space-y-2">
              <Label>Voice Provider</Label>
              <Select defaultValue="elevenlabs">
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="elevenlabs">ElevenLabs</SelectItem>
                  <SelectItem value="playht">Play.ht</SelectItem>
                  <SelectItem value="deepgram">Deepgram</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>API Key</Label>
              <Input type="password" placeholder="••••••••" className="bg-secondary border-border" />
            </div>
            <Button onClick={save} className="gradient-accent text-primary-foreground">Save Changes</Button>
          </div>
        </TabsContent>

        <TabsContent value="webhooks">
          <div className="rounded-lg border bg-card p-5 space-y-4">
            <div className="space-y-2">
              <Label>Call Started Webhook</Label>
              <Input placeholder="https://your-api.com/webhook/call-started" className="bg-secondary border-border" />
            </div>
            <div className="space-y-2">
              <Label>Call Ended Webhook</Label>
              <Input placeholder="https://your-api.com/webhook/call-ended" className="bg-secondary border-border" />
            </div>
            <div className="space-y-2">
              <Label>Appointment Booked Webhook</Label>
              <Input placeholder="https://your-api.com/webhook/appointment" className="bg-secondary border-border" />
            </div>
            <Button onClick={save} className="gradient-accent text-primary-foreground">Save Changes</Button>
          </div>
        </TabsContent>

        <TabsContent value="team">
          <div className="rounded-lg border bg-card">
            <div className="p-5 border-b flex items-center justify-between">
              <h3 className="text-sm font-medium text-foreground">Team Members</h3>
              <Button size="sm" className="gradient-accent text-primary-foreground"><Plus className="mr-1 h-3 w-3" /> Invite</Button>
            </div>
            <div className="divide-y">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm text-foreground">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground rounded-md bg-secondary px-2 py-1">{m.role}</span>
                    {m.role !== "Owner" && (
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
