import { useState } from "react";
import { Upload, Globe, Plus, FileText, HelpCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

interface KnowledgeItem {
  id: number;
  type: "document" | "faq" | "url";
  name: string;
  date: string;
}

const initialItems: KnowledgeItem[] = [
  { id: 1, type: "document", name: "Product Guide v2.pdf", date: "2026-03-01" },
  { id: 2, type: "faq", name: "How do I reset my password?", date: "2026-02-28" },
  { id: 3, type: "url", name: "https://docs.example.com", date: "2026-02-25" },
  { id: 4, type: "document", name: "Pricing FAQ.docx", date: "2026-02-20" },
];

export default function KnowledgeBase() {
  const [items, setItems] = useState<KnowledgeItem[]>(initialItems);
  const { toast } = useToast();

  const addItem = (type: KnowledgeItem["type"], name: string) => {
    if (!name.trim()) return;
    setItems((prev) => [...prev, { id: Date.now(), type, name, date: new Date().toISOString().split("T")[0] }]);
    toast({ title: "Knowledge added", description: `"${name}" has been added.` });
  };

  const deleteItem = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const iconMap = { document: FileText, faq: HelpCircle, url: Globe };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Knowledge Base</h1>
        <p className="text-sm text-muted-foreground mt-1">Upload knowledge for your AI agents</p>
      </div>

      <Tabs defaultValue="upload" className="space-y-4">
        <TabsList className="bg-secondary">
          <TabsTrigger value="upload">Upload Document</TabsTrigger>
          <TabsTrigger value="faq">Add FAQ</TabsTrigger>
          <TabsTrigger value="url">Website URL</TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <div className="rounded-lg border bg-card p-8 text-center">
            <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm text-foreground font-medium">Upload PDF or DOCX files</p>
            <p className="text-xs text-muted-foreground mt-1 mb-4">Drag & drop or click to browse</p>
            <Button variant="outline" onClick={() => addItem("document", `Document_${Date.now()}.pdf`)}>
              Browse Files
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="faq">
          <form
            className="rounded-lg border bg-card p-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              addItem("faq", form.get("question") as string);
              e.currentTarget.reset();
            }}
          >
            <Input name="question" placeholder="Question" className="bg-secondary border-border" required />
            <Textarea name="answer" placeholder="Answer" className="bg-secondary border-border" rows={3} required />
            <Button type="submit" className="gradient-accent text-primary-foreground"><Plus className="mr-2 h-4 w-4" /> Add FAQ</Button>
          </form>
        </TabsContent>

        <TabsContent value="url">
          <form
            className="rounded-lg border bg-card p-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              addItem("url", form.get("url") as string);
              e.currentTarget.reset();
            }}
          >
            <Input name="url" type="url" placeholder="https://example.com/docs" className="bg-secondary border-border" required />
            <Button type="submit" className="gradient-accent text-primary-foreground"><Globe className="mr-2 h-4 w-4" /> Crawl Website</Button>
          </form>
        </TabsContent>
      </Tabs>

      <div className="rounded-lg border bg-card">
        <div className="p-5 border-b">
          <h3 className="text-sm font-medium text-foreground">Knowledge Sources</h3>
        </div>
        <div className="divide-y">
          {items.map((item) => {
            const Icon = iconMap[item.type];
            return (
              <div key={item.id} className="flex items-center justify-between px-5 py-3 hover:bg-secondary/50 transition-colors">
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.type} · {item.date}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteItem(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
