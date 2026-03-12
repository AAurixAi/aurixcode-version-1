import { useState, useEffect } from "react";
import { Phone, Bot, Calendar, Clock, IndianRupee, TrendingUp, Activity } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { VoiceCallSimulator } from "@/components/VoiceCallSimulator";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line,
} from "recharts";

interface DashboardStats {
  totalCalls: number;
  activeCalls: number;
  totalAgents: number;
  activeAgents: number;
  totalMinutes: number;
  totalCost: number;
  avgDuration: number;
  completionRate: number;
}

interface RecentCall {
  id: string;
  callerPhone: string;
  agent: { name: string };
  duration: number;
  status: string;
  startedAt: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCalls: 0,
    activeCalls: 0,
    totalAgents: 0,
    activeAgents: 0,
    totalMinutes: 0,
    totalCost: 0,
    avgDuration: 0,
    completionRate: 0,
  });
  const [recentCalls, setRecentCalls] = useState<RecentCall[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      
      // Fetch stats
      const statsRes = await fetch('http://localhost:3001/api/analytics/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // Fetch recent calls
      const callsRes = await fetch('http://localhost:3001/api/calls?limit=10', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (callsRes.ok) {
        const callsData = await callsRes.json();
        setRecentCalls(callsData);
      }

      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and auto-refresh every 3 seconds (real-time feel)
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 3000); // 3 seconds for near real-time
    return () => clearInterval(interval);
  }, []);

  // Format time ago
  const timeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
  };

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate cost per minute (₹1.75 average)
  const costPerMinute = 1.75;
  const estimatedCost = (stats.totalMinutes * costPerMinute).toFixed(2);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Real-Time Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Live analytics • Last updated {timeAgo(lastUpdate.toISOString())}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Activity className="h-3 w-3 animate-pulse text-success" />
          <span>Live</span>
        </div>
      </div>

      {/* Real-time Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard 
          icon={Phone} 
          title="Total Calls Today" 
          value={stats.totalCalls.toString()} 
          change={`${stats.activeCalls} active now`}
          changeType={stats.activeCalls > 0 ? "positive" : "neutral"} 
        />
        <MetricCard 
          icon={Bot} 
          title="Active Agents" 
          value={`${stats.activeAgents}/${stats.totalAgents}`}
          change={`${stats.totalAgents} total agents`}
          changeType="positive" 
        />
        <MetricCard 
          icon={Clock} 
          title="Total Minutes" 
          value={stats.totalMinutes.toString()}
          change={`Avg ${Math.floor(stats.avgDuration / 60)}:${(stats.avgDuration % 60).toString().padStart(2, '0')}/call`}
          changeType="neutral" 
        />
        <MetricCard 
          icon={IndianRupee} 
          title="Estimated Cost" 
          value={`₹${estimatedCost}`}
          change={`₹${costPerMinute}/min rate`}
          changeType="neutral" 
        />
      </div>

      {/* Performance Metrics */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-foreground">Completion Rate</h3>
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
          <div className="text-3xl font-bold text-foreground">{stats.completionRate}%</div>
          <p className="text-xs text-muted-foreground mt-1">Calls successfully completed</p>
        </div>

        <div className="rounded-lg border bg-card p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-foreground">Avg Call Duration</h3>
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <div className="text-3xl font-bold text-foreground">
            {Math.floor(stats.avgDuration / 60)}:{(stats.avgDuration % 60).toString().padStart(2, '0')}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Minutes per call</p>
        </div>

        <div className="rounded-lg border bg-card p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-foreground">Cost Per Call</h3>
            <IndianRupee className="h-4 w-4 text-warning" />
          </div>
          <div className="text-3xl font-bold text-foreground">
            ₹{((stats.avgDuration / 60) * costPerMinute).toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Average cost</p>
        </div>
      </div>

      {/* Recent Calls Table */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border bg-card">
          <div className="p-5 border-b flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground">Recent Call Activity</h3>
            <span className="text-xs text-muted-foreground">{recentCalls.length} calls</span>
          </div>
          <div className="overflow-x-auto">
            {recentCalls.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Phone className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No calls yet</p>
                <p className="text-xs mt-1">Calls will appear here in real-time</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="px-5 py-3 text-left font-medium">Caller</th>
                    <th className="px-5 py-3 text-left font-medium">Agent</th>
                    <th className="px-5 py-3 text-left font-medium">Duration</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-left font-medium">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCalls.map((call) => (
                    <tr key={call.id} className="border-b last:border-0 hover:bg-secondary/50 transition-colors">
                      <td className="px-5 py-3 text-foreground">{call.callerPhone}</td>
                      <td className="px-5 py-3 text-foreground">{call.agent?.name || 'Unknown'}</td>
                      <td className="px-5 py-3 text-foreground">{formatDuration(call.duration)}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          call.status === "COMPLETED" ? "bg-success/10 text-success" :
                          call.status === "ACTIVE" ? "bg-primary/10 text-primary" :
                          call.status === "FAILED" ? "bg-destructive/10 text-destructive" :
                          "bg-warning/10 text-warning"
                        }`}>
                          {call.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{timeAgo(call.startedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <VoiceCallSimulator />
      </div>
    </div>
  );
}
