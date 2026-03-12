import { useState, useEffect } from "react";
import { MetricCard } from "@/components/MetricCard";
import { Phone, TrendingUp, Clock, HelpCircle } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

const COLORS = ["hsl(24, 100%, 50%)", "hsl(200, 70%, 50%)", "hsl(150, 60%, 45%)", "hsl(280, 65%, 55%)"];

export default function Analytics() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch('http://localhost:3001/api/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">No analytics data available</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">Insights into your AI voice platform performance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard 
          icon={Phone} 
          title="Total Calls" 
          value={analytics.totalCalls.toString()} 
          change={`${analytics.callsChange >= 0 ? '+' : ''}${analytics.callsChange}% this month`} 
          changeType={analytics.callsChange >= 0 ? "positive" : "negative"} 
        />
        <MetricCard 
          icon={TrendingUp} 
          title="Avg. Duration" 
          value={analytics.avgDuration} 
          change={`${analytics.totalMinutes} total minutes`} 
          changeType="neutral" 
        />
        <MetricCard 
          icon={Clock} 
          title="Active Agents" 
          value={analytics.activeAgents.toString()} 
          change={`${analytics.totalAgents} total agents`} 
          changeType="neutral" 
        />
        <MetricCard 
          icon={HelpCircle} 
          title="Completed Calls" 
          value={analytics.completedCalls.toString()} 
          change={`${analytics.completionRate}% completion rate`} 
          changeType={analytics.completionRate >= 80 ? "positive" : "neutral"} 
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border bg-card p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">Calls Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={analytics.trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 6%, 20%)" />
              <XAxis dataKey="date" tick={{ fill: "hsl(220, 6%, 55%)", fontSize: 12 }} />
              <YAxis tick={{ fill: "hsl(220, 6%, 55%)", fontSize: 12 }} />
              <Tooltip contentStyle={{ backgroundColor: "hsl(220, 6%, 13%)", border: "1px solid hsl(220, 6%, 20%)", borderRadius: 8, color: "#f2f2f2" }} />
              <Line type="monotone" dataKey="calls" stroke="hsl(24, 100%, 50%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border bg-card p-5">
          <h3 className="text-sm font-medium text-foreground mb-4">Calls by Agent</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie 
                data={analytics.agentDistribution} 
                cx="50%" 
                cy="50%" 
                innerRadius={60} 
                outerRadius={100} 
                paddingAngle={4} 
                dataKey="value"
              >
                {analytics.agentDistribution.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: "hsl(220, 6%, 13%)", border: "1px solid hsl(220, 6%, 20%)", borderRadius: 8, color: "#f2f2f2" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {analytics.agentDistribution.map((item: any, i: number) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                {item.name} ({item.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-5">
        <h3 className="text-sm font-medium text-foreground mb-4">Recent Calls</h3>
        <div className="space-y-2">
          {analytics.recentCalls.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No calls yet. Start making calls to see analytics!</p>
          ) : (
            analytics.recentCalls.map((call: any) => (
              <div key={call.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{call.agentName}</p>
                    <p className="text-xs text-muted-foreground">{call.callerPhone}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm">{call.duration}</p>
                  <p className="text-xs text-muted-foreground">{call.timeAgo}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
