import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useNavigate, Link } from "react-router-dom";
import { Mic } from "lucide-react";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default function Login() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string; password: string }>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    // Clear any invalid tokens on mount
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
  }, []);

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || 'Login failed');
        return;
      }

      const result = await response.json();
      localStorage.setItem("auth_token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error('Login error:', error);
      alert('Failed to connect to server. Make sure backend is running on port 3001');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30 flex flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <img 
            src="/aurixlogo.jpeg" 
            alt="AURIX AI Logo" 
            className="h-12 w-12 rounded-lg object-cover bg-white p-1.5 shadow-md"
          />
          <span className="text-lg font-bold text-foreground">AURIX AI</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/">
            <Button variant="outline" size="sm">Home</Button>
          </Link>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center px-6">
        <Card className="w-full max-w-md p-6 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Login</h1>
            <p className="text-sm text-muted-foreground mt-1">Access your dashboard</p>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
              {errors.email && <span className="text-xs text-destructive">{errors.email.message}</span>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" {...register("password")} />
              {errors.password && <span className="text-xs text-destructive">{errors.password.message}</span>}
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              Sign In
            </Button>
          </form>
          <div className="text-xs text-muted-foreground">
            Don't have an account? <Link to="/register" className="text-primary hover:underline">Sign up</Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
