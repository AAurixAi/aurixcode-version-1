import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";

export default function Landing() {
  const words = useMemo(() => ["sales", "support", "bookings"], []);
  const [wordIndex, setWordIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setSubIndex((v) => v + (reverse ? -1 : 1));
      const full = words[wordIndex].length;
      if (!reverse && subIndex === full) {
        setReverse(true);
      } else if (reverse && subIndex === 0) {
        setReverse(false);
        setWordIndex((i) => (i + 1) % words.length);
      }
    }, reverse ? 100 : 200); // Slowed down typing speed
    return () => clearTimeout(t);
  }, [subIndex, reverse, wordIndex, words]);

  useEffect(() => {
    const t = setInterval(() => setBlink((b) => !b), 500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-background to-muted/30">
      <style>
        {`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0% { transform: translateY(0px) translateX(0px) scale(1); }
          50% { transform: translateY(-12px) translateX(8px) scale(1.03); }
          100% { transform: translateY(0px) translateX(0px) scale(1); }
        }
        @keyframes fadeIn {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes caretBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 20px rgba(99,102,241,0.3); }
          50% { box-shadow: 0 0 40px rgba(99,102,241,0.6), 0 0 60px rgba(16,185,129,0.4); }
        }
        @keyframes slideInUp {
          0% { opacity: 0; transform: translateY(30px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shimmer {
          0% { background-position: -100% 0; }
          100% { background-position: 100% 0; }
        }
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-3deg); }
          75% { transform: rotate(3deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
        @keyframes slideInLeft {
          0% { opacity: 0; transform: translateX(-30px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInRight {
          0% { opacity: 0; transform: translateX(30px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes bounceIn {
          0% { opacity: 0; transform: scale(0.3); }
          50% { opacity: 1; transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        `}
      </style>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(1000px 500px at 10% 10%, rgba(99,102,241,0.12), transparent 60%), radial-gradient(800px 400px at 90% 20%, rgba(16,185,129,0.12), transparent 60%)",
        }}
      />
      <div
        className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full blur-3xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(16,185,129,0.25))",
          animation: "float 12s ease-in-out infinite",
        }}
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full blur-3xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(16,185,129,0.20), rgba(236,72,153,0.20))",
          animation: "float 14s ease-in-out infinite",
        }}
      />
      <header className="flex items-center justify-between px-6 py-4 backdrop-blur-sm bg-background/80 sticky top-0 z-50 border-b border-border/50">
        <div className="flex items-center gap-3">
          <img 
            src="/aurixlogo.jpeg" 
            alt="AURIX AI Logo" 
            className="h-12 w-12 rounded-xl object-cover bg-white p-1.5 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          />
          <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            AURIX AI
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all duration-300"
            >
              Login
            </Button>
          </Link>
        </div>
      </header>

      <main className="px-6">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl text-center py-24" style={{ animation: "slideInUp 800ms ease-out forwards" }}>
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 text-sm text-primary">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            AI-Powered Voice Technology • Made in India
          </div>
          
          <h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent mb-6"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #6366F1 0%, #10B981 50%, #EC4899 100%)",
              backgroundSize: "200% 200%",
              animation: "gradientShift 8s ease infinite",
            }}
          >
            Voice AI Agents that actually talk and get work done
          </h1>
          
          <p className="mt-6 text-muted-foreground text-lg sm:text-xl max-w-3xl mx-auto leading-relaxed" style={{ animation: "fadeIn 900ms ease forwards" }}>
            Launch accurate, real-time voice agents for{" "}
            <span className="text-foreground font-semibold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              {words[wordIndex].slice(0, subIndex)}
            </span>
            <span
              className="inline-block align-[-3px]"
              style={{
                borderLeft: "2px solid currentColor",
                height: "1em",
                marginLeft: "2px",
                opacity: blink ? 1 : 0,
                animation: "caretBlink 1s step-end infinite",
              }}
            />
            . Try a live demo call right in your browser.
          </p>
          
          <div className="mt-10 flex justify-center gap-4 flex-wrap" style={{ animation: "fadeIn 1200ms ease forwards" }}>
            <Link to="/login">
              <Button 
                className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 font-semibold text-lg"
                style={{ animation: "pulseGlow 3s ease-in-out infinite" }}
              >
                <span className="flex items-center gap-2">
                  <Mic className="h-5 w-5" />
                  Start Demo Call
                </span>
              </Button>
            </Link>
            <Link to="/agents">
              <Button 
                variant="outline" 
                className="px-8 py-4 rounded-full border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 hover:scale-105 font-semibold text-lg"
              >
                Explore Agents
              </Button>
            </Link>
          </div>
          
          <div className="mt-12 flex items-center justify-center gap-2 text-muted-foreground">
            <span className="inline-flex gap-1">
              <span className="animate-bounce">●</span>
              <span className="animate-bounce" style={{ animationDelay: "150ms" }}>●</span>
              <span className="animate-bounce" style={{ animationDelay: "300ms" }}>●</span>
            </span>
            <span className="font-medium">Live demo ready</span>
          </div>

          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto" style={{ animation: "fadeIn 1400ms ease forwards" }}>
            <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
              <div className="flex items-center gap-2 text-3xl font-bold text-primary">
                <span className="text-4xl">₹2</span>
                <span className="text-base text-muted-foreground">per min</span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">Affordable pricing</p>
              <p className="text-xs text-muted-foreground text-center">Pay-as-you-go model</p>
            </div>
            
            <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20">
              <div className="flex items-center gap-2">
                <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
                <span className="text-xl font-semibold">15+ Languages</span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">Multi-language support</p>
              <p className="text-xs text-muted-foreground text-center">Global reach</p>
            </div>
            
            <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20">
              <div className="flex items-center gap-2">
                <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="text-xl font-semibold">Real-time</span>
              </div>
              <p className="text-sm text-muted-foreground font-medium">Instant responses</p>
              <p className="text-xs text-muted-foreground text-center">Zero latency</p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="mx-auto max-w-6xl py-20" style={{ animation: "fadeIn 1600ms ease forwards" }}>
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get started with voice AI in minutes, not hours
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4" style={{ animation: "slideInLeft 800ms ease-out forwards" }}>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-semibold">Choose Your Agent</h3>
              <p className="text-muted-foreground">Select from pre-built agents or create your own custom voice assistant</p>
            </div>
            
            <div className="text-center space-y-4" style={{ animation: "fadeIn 1000ms ease-out forwards" }}>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-emerald-500">2</span>
              </div>
              <h3 className="text-xl font-semibold">Start Conversation</h3>
              <p className="text-muted-foreground">Click start and begin talking naturally - no complex setup required</p>
            </div>
            
            <div className="text-center space-y-4" style={{ animation: "slideInRight 800ms ease-out forwards" }}>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/20 to-purple-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-purple-500">3</span>
              </div>
              <h3 className="text-xl font-semibold">Scale & Deploy</h3>
              <p className="text-muted-foreground">Deploy across your business with ₹2/min pricing and 99.9% uptime</p>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="mx-auto max-w-6xl py-20" style={{ animation: "fadeIn 1800ms ease forwards" }}>
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Trusted by Businesses
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See what our customers are saying about AURIX AI
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-card to-card/80 rounded-2xl p-6 border border-border/50">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-muted-foreground mb-4">"AURIX AI transformed our customer support. The ₹2/min pricing is incredibly reasonable for the quality we get."</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/10"></div>
                <div>
                  <p className="font-semibold text-sm">Priya Sharma</p>
                  <p className="text-xs text-muted-foreground">Support Manager, TechCorp</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-card to-card/80 rounded-2xl p-6 border border-border/50">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-muted-foreground mb-4">"The multi-language support is amazing. We serve customers in Hindi, English, and regional languages seamlessly."</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-500/10"></div>
                <div>
                  <p className="font-semibold text-sm">Rajesh Kumar</p>
                  <p className="text-xs text-muted-foreground">CEO, LocalMart</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-card to-card/80 rounded-2xl p-6 border border-border/50">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-muted-foreground mb-4">"Real-time responses and 99.9% uptime make this perfect for our high-volume call center."</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-purple-500/10"></div>
                <div>
                  <p className="font-semibold text-sm">Anita Desai</p>
                  <p className="text-xs text-muted-foreground">Operations Director, CallHub</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="mx-auto max-w-4xl text-center py-20" style={{ animation: "fadeIn 2000ms ease forwards" }}>
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-emerald-500/10 rounded-3xl p-12 border border-primary/20">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to Transform Your Business?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of businesses using AURIX AI to provide better customer experiences
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/login">
                <Button 
                  className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 font-semibold text-lg"
                  style={{ animation: "pulseGlow 3s ease-in-out infinite" }}
                >
                  <span className="flex items-center gap-2">
                    <Mic className="h-5 w-5" />
                    Start Free Demo
                  </span>
                </Button>
              </Link>
              <Button 
                variant="outline" 
                className="px-8 py-4 rounded-full border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 hover:scale-105 font-semibold text-lg"
              >
                Contact Sales
              </Button>
            </div>
            <div className="mt-6 flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Setup in 5 minutes</span>
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Pricing Section */}
        <section className="mx-auto max-w-4xl text-center py-16" style={{ animation: "fadeIn 1600ms ease forwards" }}>
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-emerald-500/10 rounded-3xl p-8 border border-primary/20 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold text-primary">₹2</span>
                <div className="flex flex-col items-start">
                  <span className="text-xl font-semibold text-foreground">per minute</span>
                  <span className="text-sm text-muted-foreground">Pay-as-you-go pricing</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6 w-full">
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-blue-500/10 flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                    </svg>
                  </div>
                  <span className="font-semibold text-sm">15+ Languages</span>
                  <span className="text-xs text-muted-foreground">Global support</span>
                </div>
                
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 flex items-center justify-center">
                    <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <span className="font-semibold text-sm">Real-time</span>
                  <span className="text-xs text-muted-foreground">Instant responses</span>
                </div>
                
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-background/50">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-500/10 flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="font-semibold text-sm">99.9% Uptime</span>
                  <span className="text-xs text-muted-foreground">Reliable service</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl grid gap-6 sm:grid-cols-3" style={{ animation: "fadeIn 1400ms ease forwards" }}>
          <div className="group relative rounded-2xl border bg-gradient-to-br from-card to-card/80 p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:border-primary/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Real Conversations</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">Browser STT/TTS with a backend LLM via OpenRouter.</p>
            </div>
          </div>
          
          <div className="group relative rounded-2xl border bg-gradient-to-br from-card to-card/80 p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:border-primary/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Model Choice</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">Pick from free models or auto-router for your use case.</p>
            </div>
          </div>
          
          <div className="group relative rounded-2xl border bg-gradient-to-br from-card to-card/80 p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:border-primary/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Accuracy Controls</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">Confirmation gates and temperature tuning built-in.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-b from-background to-muted/30 border-t border-border/50 mt-20">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80">
                  <Mic className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  AURIX AI
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                Voice AI Agents that actually talk and get work done. Real-time conversations with multi-language support.
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Live and ready to use
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground">Product</h4>
              <div className="space-y-2">
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">API</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Documentation</a>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground">Support</h4>
              <div className="space-y-2">
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Help Center</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Status</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Community</a>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground">Company</h4>
              <div className="space-y-2">
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">About</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Blog</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Careers</a>
                <a href="#" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-border/50">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-muted-foreground">
                © 2024 AURIX AI. All rights reserved.
              </p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>Made with ❤️ in India</span>
                <span>•</span>
                <span>₹2/min • 15+ Languages • Real-time</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
