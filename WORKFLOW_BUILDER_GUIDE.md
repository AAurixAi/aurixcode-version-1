# Visual Workflow Builder - Guide

## Overview
The Visual Workflow Builder is a node-based automation designer that lets you create complex workflows by dragging and connecting nodes.

## How to Access
1. Go to Automations page
2. Click "Visual Builder" button in top right
3. Or navigate to: `http://localhost:8080/workflow-builder`

## Features

### Node Types

#### 🔵 Trigger Nodes (Blue)
Starting points for your workflow:
- Call Ended
- Call Started
- Appointment Requested
- Keyword Detected

#### 🟡 Condition Nodes (Yellow)
Decision points and filters:
- If/Else logic
- Check Duration
- Keyword Filter
- Sentiment analysis

#### 🟢 Action Nodes (Green)
What happens when conditions are met:
- Send Webhook
- Send Email
- Send SMS
- Create Calendar Event
- Create CRM Lead

### How to Use

#### 1. Add Nodes
- Click any node button in the left sidebar
- Node appears on canvas
- Drag to position it

#### 2. Connect Nodes
- Hover over a node edge (small circles appear)
- Click and drag from one node to another
- Arrow shows the flow direction

#### 3. Build Workflow
Example: Appointment Booking Flow
```
[Call Ended] 
    ↓
[Duration > 60s?]
    ↓ Yes
[Send Email] → [Create Calendar] → [Send SMS]
```

#### 4. Save & Test
- Click "Save Workflow" to persist
- Click "Test" to run with sample data

### Canvas Controls

- **Pan**: Click and drag on empty space
- **Zoom**: Mouse wheel or use controls (bottom left)
- **Minimap**: Overview in bottom right corner
- **Delete Node**: Select node and press Delete key
- **Delete Edge**: Click edge and press Delete key

## Example Workflows

### 1. Simple Notification
```
Call Ended → Send Webhook
```

### 2. Conditional Email
```
Call Ended → Check Duration > 2 min → Send Email
```

### 3. Multi-Step Lead Flow
```
Call Ended 
    ↓
Check if "interested" mentioned
    ↓ Yes
Send Email → Create CRM Lead → Schedule Follow-up
    ↓ No
Add to Nurture List
```

### 4. Appointment Booking
```
Call Ended
    ↓
Extract appointment request
    ↓
Create Calendar Event
    ↓
Send SMS Confirmation → Send Email Confirmation
```

## Tips

💡 **Start Simple**: Begin with trigger → action, then add conditions
💡 **Use Minimap**: Navigate large workflows easily
💡 **Test Often**: Use test button to verify logic
💡 **Branch Logic**: One condition can lead to multiple actions
💡 **Chain Actions**: Connect multiple actions in sequence

## Current Status

✅ Visual canvas with drag & drop
✅ Three node types (Trigger, Condition, Action)
✅ Connect nodes with animated arrows
✅ Zoom, pan, minimap controls
✅ Add nodes from sidebar
✅ Save workflow structure

🚧 Coming Soon:
- Node configuration panels (click to edit)
- Workflow execution engine
- Load saved workflows
- Workflow templates
- Real-time testing
- Workflow versioning

## Technical Details

**Library**: ReactFlow (industry standard)
**Data Structure**: Nodes + Edges JSON
**Storage**: Will save to database as JSON
**Execution**: Will integrate with existing automation engine

## Next Steps

1. Click node to configure (webhook URL, email template, etc.)
2. Load/save workflows from database
3. Execute workflows when triggers fire
4. Add more node types (AI analysis, data transform, etc.)
5. Workflow templates library

The visual builder gives you a powerful way to design complex automations without code!
