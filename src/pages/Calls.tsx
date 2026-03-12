import { useState } from "react";
import { Phone, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface CallRecord {
  id: number;
  caller: string;
  agent: string;
  duration: string;
  status: string;
  date: string;
  transcript: string;
}

const callsData: CallRecord[] = [
  { id: 1, caller: "+1 (555) 123-4567", agent: "Sales Bot", duration: "3:42", status: "Completed", date: "2026-03-04 14:23", transcript: "Agent: Hello! Thanks for calling. How can I help you today?\nCaller: Hi, I'm interested in your premium plan.\nAgent: Great choice! Our premium plan includes unlimited calls, priority support, and advanced analytics. Would you like me to walk you through the details?\nCaller: Yes, please.\nAgent: The premium plan is $99/month and includes..." },
  { id: 2, caller: "+1 (555) 987-6543", agent: "Support Agent", duration: "5:18", status: "Completed", date: "2026-03-04 14:15", transcript: "Agent: Welcome to support. How can I assist you?\nCaller: I'm having trouble with my account settings.\nAgent: I'd be happy to help. Can you describe the issue?\nCaller: I can't update my billing information..." },
  { id: 3, caller: "+1 (555) 456-7890", agent: "Booking Assistant", duration: "2:05", status: "Transferred", date: "2026-03-04 13:58", transcript: "Agent: Hi there! Would you like to book an appointment?\nCaller: Yes, I need to see Dr. Smith.\nAgent: Let me check availability... I see openings on Thursday at 2pm and Friday at 10am.\nCaller: Thursday works. But I also have a complex question about insurance..." },
  { id: 4, caller: "+1 (555) 321-0987", agent: "Sales Bot", duration: "4:33", status: "Completed", date: "2026-03-04 13:40", transcript: "Agent: Hello! How can I help?\nCaller: What's the difference between your starter and pro plans?\nAgent: Great question! Let me break that down for you..." },
  { id: 5, caller: "+1 (555) 654-3210", agent: "Support Agent", duration: "0:12", status: "Missed", date: "2026-03-04 13:22", transcript: "Call was not answered." },
  { id: 6, caller: "+1 (555) 111-2222", agent: "Sales Bot", duration: "6:01", status: "Completed", date: "2026-03-04 12:55", transcript: "Agent: Welcome! I see you visited our pricing page. Can I help answer any questions?\nCaller: Yes, do you offer annual discounts?..." },
];

export default function Calls() {
  const [selected, setSelected] = useState<CallRecord | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Calls</h1>
        <p className="text-sm text-muted-foreground mt-1">View and manage all call logs</p>
      </div>

      <div className="rounded-lg border bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="px-5 py-3 text-left font-medium">Caller</th>
              <th className="px-5 py-3 text-left font-medium">Agent</th>
              <th className="px-5 py-3 text-left font-medium">Duration</th>
              <th className="px-5 py-3 text-left font-medium">Status</th>
              <th className="px-5 py-3 text-left font-medium">Date & Time</th>
            </tr>
          </thead>
          <tbody>
            {callsData.map((call) => (
              <tr
                key={call.id}
                onClick={() => setSelected(call)}
                className="border-b last:border-0 hover:bg-secondary/50 transition-colors cursor-pointer"
              >
                <td className="px-5 py-3 text-foreground flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                  {call.caller}
                </td>
                <td className="px-5 py-3 text-foreground">{call.agent}</td>
                <td className="px-5 py-3 text-foreground">{call.duration}</td>
                <td className="px-5 py-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    call.status === "Completed" ? "bg-success/10 text-success" :
                    call.status === "Transferred" ? "bg-warning/10 text-warning" :
                    "bg-destructive/10 text-destructive"
                  }`}>
                    {call.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{call.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-card border max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-foreground">Call Transcript</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground">Caller:</span> <span className="text-foreground">{selected.caller}</span></div>
                <div><span className="text-muted-foreground">Agent:</span> <span className="text-foreground">{selected.agent}</span></div>
                <div><span className="text-muted-foreground">Duration:</span> <span className="text-foreground">{selected.duration}</span></div>
                <div><span className="text-muted-foreground">Status:</span> <span className="text-foreground">{selected.status}</span></div>
              </div>
              <div className="rounded-md bg-secondary p-4 text-sm text-foreground whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                {selected.transcript}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
