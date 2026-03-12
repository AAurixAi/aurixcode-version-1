import { useCallback, useState } from 'react';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Background,
  Controls,
  MiniMap,
  Connection,
  useNodesState,
  useEdgesState,
  MarkerType,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from '@/components/ui/button';
import { Play, Save, Zap, GitBranch, Send, Mail, MessageSquare, Calendar, Webhook, Database, Users, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Custom Node Components
const TriggerNode = ({ data }: any) => (
  <div className="px-4 py-3 shadow-lg rounded-lg bg-blue-500 border-2 border-blue-600 min-w-[180px]">
    <div className="flex items-center gap-2 text-white font-semibold">
      <Zap className="h-4 w-4" />
      <div className="text-sm">Trigger</div>
    </div>
    <div className="text-xs text-blue-100 mt-1">{data.label}</div>
  </div>
);

const ConditionNode = ({ data }: any) => (
  <div className="px-4 py-3 shadow-lg rounded-lg bg-yellow-500 border-2 border-yellow-600 min-w-[180px]">
    <div className="flex items-center gap-2 text-white font-semibold">
      <GitBranch className="h-4 w-4" />
      <div className="text-sm">Condition</div>
    </div>
    <div className="text-xs text-yellow-100 mt-1">{data.label}</div>
  </div>
);

const ActionNode = ({ data }: any) => (
  <div className="px-4 py-3 shadow-lg rounded-lg bg-green-500 border-2 border-green-600 min-w-[180px]">
    <div className="flex items-center gap-2 text-white font-semibold">
      <Send className="h-4 w-4" />
      <div className="text-sm">Action</div>
    </div>
    <div className="text-xs text-green-100 mt-1">{data.label}</div>
  </div>
);

const nodeTypes = {
  trigger: TriggerNode,
  condition: ConditionNode,
  action: ActionNode,
};

// Initial example workflow
const initialNodes: Node[] = [
  {
    id: '1',
    type: 'trigger',
    position: { x: 250, y: 50 },
    data: { label: 'Call Ended' },
  },
  {
    id: '2',
    type: 'condition',
    position: { x: 250, y: 180 },
    data: { label: 'Duration > 60 seconds?' },
  },
  {
    id: '3',
    type: 'action',
    position: { x: 100, y: 310 },
    data: { label: 'Send Email' },
  },
  {
    id: '4',
    type: 'action',
    position: { x: 400, y: 310 },
    data: { label: 'Create CRM Lead' },
  },
  {
    id: '5',
    type: 'action',
    position: { x: 250, y: 440 },
    data: { label: 'Send Webhook' },
  },
];

const initialEdges: Edge[] = [
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    animated: true,
    style: { stroke: '#3b82f6', strokeWidth: 3 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
  },
  {
    id: 'e2-3',
    source: '2',
    target: '3',
    label: '✓ Yes',
    animated: true,
    style: { stroke: '#22c55e', strokeWidth: 3 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
    labelStyle: { fill: '#22c55e', fontWeight: 600 },
    labelBgStyle: { fill: '#1a1a1a' },
  },
  {
    id: 'e2-4',
    source: '2',
    target: '4',
    label: '✓ Yes',
    animated: true,
    style: { stroke: '#22c55e', strokeWidth: 3 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
    labelStyle: { fill: '#22c55e', fontWeight: 600 },
    labelBgStyle: { fill: '#1a1a1a' },
  },
  {
    id: 'e3-5',
    source: '3',
    target: '5',
    animated: true,
    style: { stroke: '#10b981', strokeWidth: 3 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
  },
  {
    id: 'e4-5',
    source: '4',
    target: '5',
    animated: true,
    style: { stroke: '#10b981', strokeWidth: 3 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
  },
];

export default function WorkflowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNodeType, setSelectedNodeType] = useState<'trigger' | 'condition' | 'action'>('action');
  const { toast } = useToast();

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ 
      ...params, 
      animated: true, 
      style: { stroke: '#3b82f6', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' } 
    }, eds)),
    [setEdges]
  );

  const addNode = (type: 'trigger' | 'condition' | 'action') => {
    const newNode: Node = {
      id: `${nodes.length + 1}`,
      type,
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: { 
        label: type === 'trigger' ? 'New Trigger' : 
               type === 'condition' ? 'New Condition' : 
               'New Action' 
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleSave = () => {
    const workflow = {
      nodes,
      edges,
    };
    console.log('Saving workflow:', workflow);
    toast({ title: 'Workflow saved!', description: 'Your automation workflow has been saved.' });
  };

  const handleTest = () => {
    toast({ title: 'Testing workflow...', description: 'Running test execution with sample data.' });
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-card via-card to-secondary border-b border-border px-6 py-4 flex items-center justify-between shadow-lg">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-orange-500 bg-clip-text text-transparent">
            Workflow Builder
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Design powerful automation workflows visually</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleTest} className="gap-2 border-primary/50 hover:bg-primary/10">
            <Play className="h-4 w-4" />
            Test Run
          </Button>
          <Button onClick={handleSave} className="gap-2 bg-gradient-to-r from-primary to-orange-500 hover:opacity-90">
            <Save className="h-4 w-4" />
            Save Workflow
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Enhanced Sidebar */}
        <div className="w-72 bg-card border-r border-border p-5 overflow-y-auto shadow-xl">
          <div className="mb-6">
            <h3 className="font-bold text-foreground mb-2 text-lg">Node Library</h3>
            <p className="text-xs text-muted-foreground">Drag or click to add nodes to your workflow</p>
          </div>
          
          <div className="space-y-4">
            {/* Triggers Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-1 w-1 rounded-full bg-blue-500"></div>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Triggers</p>
              </div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-blue-500/10 to-blue-600/10 border-blue-500/30 hover:border-blue-500/50 hover:bg-blue-500/20 transition-all"
                  onClick={() => addNode('trigger')}
                >
                  <div className="p-1.5 bg-blue-500/20 rounded-lg">
                    <Zap className="h-4 w-4 text-blue-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Call Ended</div>
                    <div className="text-xs text-muted-foreground">When call completes</div>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-blue-500/10 to-blue-600/10 border-blue-500/30 hover:border-blue-500/50 hover:bg-blue-500/20 transition-all"
                  onClick={() => addNode('trigger')}
                >
                  <div className="p-1.5 bg-blue-500/20 rounded-lg">
                    <Zap className="h-4 w-4 text-blue-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Call Started</div>
                    <div className="text-xs text-muted-foreground">When call begins</div>
                  </div>
                </Button>
              </div>
            </div>

            {/* Conditions Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-1 w-1 rounded-full bg-yellow-500"></div>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Conditions</p>
              </div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30 hover:border-yellow-500/50 hover:bg-yellow-500/20 transition-all"
                  onClick={() => addNode('condition')}
                >
                  <div className="p-1.5 bg-yellow-500/20 rounded-lg">
                    <GitBranch className="h-4 w-4 text-yellow-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">If/Else</div>
                    <div className="text-xs text-muted-foreground">Branch logic</div>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30 hover:border-yellow-500/50 hover:bg-yellow-500/20 transition-all"
                  onClick={() => addNode('condition')}
                >
                  <div className="p-1.5 bg-yellow-500/20 rounded-lg">
                    <GitBranch className="h-4 w-4 text-yellow-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Check Duration</div>
                    <div className="text-xs text-muted-foreground">Time-based filter</div>
                  </div>
                </Button>
              </div>
            </div>

            {/* Actions Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-1 w-1 rounded-full bg-green-500"></div>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Actions</p>
              </div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-green-500/10 to-emerald-600/10 border-green-500/30 hover:border-green-500/50 hover:bg-green-500/20 transition-all"
                  onClick={() => addNode('action')}
                >
                  <div className="p-1.5 bg-green-500/20 rounded-lg">
                    <Webhook className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Send Webhook</div>
                    <div className="text-xs text-muted-foreground">POST to URL</div>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-green-500/10 to-emerald-600/10 border-green-500/30 hover:border-green-500/50 hover:bg-green-500/20 transition-all"
                  onClick={() => addNode('action')}
                >
                  <div className="p-1.5 bg-green-500/20 rounded-lg">
                    <Mail className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Send Email</div>
                    <div className="text-xs text-muted-foreground">Email notification</div>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-green-500/10 to-emerald-600/10 border-green-500/30 hover:border-green-500/50 hover:bg-green-500/20 transition-all"
                  onClick={() => addNode('action')}
                >
                  <div className="p-1.5 bg-green-500/20 rounded-lg">
                    <MessageSquare className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Send SMS</div>
                    <div className="text-xs text-muted-foreground">Text message</div>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-green-500/10 to-emerald-600/10 border-green-500/30 hover:border-green-500/50 hover:bg-green-500/20 transition-all"
                  onClick={() => addNode('action')}
                >
                  <div className="p-1.5 bg-green-500/20 rounded-lg">
                    <Calendar className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Create Calendar</div>
                    <div className="text-xs text-muted-foreground">Book appointment</div>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-3 bg-gradient-to-r from-green-500/10 to-emerald-600/10 border-green-500/30 hover:border-green-500/50 hover:bg-green-500/20 transition-all"
                  onClick={() => addNode('action')}
                >
                  <div className="p-1.5 bg-green-500/20 rounded-lg">
                    <Users className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-foreground">Create CRM Lead</div>
                    <div className="text-xs text-muted-foreground">Add to CRM</div>
                  </div>
                </Button>
              </div>
            </div>
          </div>

          {/* Help Card */}
          <div className="mt-6 p-4 bg-gradient-to-br from-primary/10 to-orange-500/10 border border-primary/20 rounded-lg">
            <div className="flex items-start gap-2">
              <div className="p-1 bg-primary/20 rounded">
                <ArrowRight className="h-3 w-3 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground mb-1">Quick Tip</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Click nodes to add them, then drag from edge to edge to connect them together.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Canvas */}
        <div className="flex-1 bg-gradient-to-br from-background via-secondary/20 to-background">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            className="bg-transparent"
            defaultEdgeOptions={{
              animated: true,
              style: { strokeWidth: 3 },
            }}
          >
            <Background 
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color="hsl(var(--muted-foreground) / 0.2)"
            />
            <Controls className="bg-card border border-border shadow-lg rounded-lg" />
            <MiniMap 
              nodeColor={(node) => {
                if (node.type === 'trigger') return '#3b82f6';
                if (node.type === 'condition') return '#eab308';
                return '#22c55e';
              }}
              className="bg-card border border-border shadow-lg rounded-lg"
              maskColor="hsl(var(--background) / 0.8)"
            />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}
