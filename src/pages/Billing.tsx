import { useState } from "react";
import { Check, Crown, Zap, Star, CreditCard, IndianRupee, Users, Phone, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  period: string;
  description: string;
  features: string[];
  limits: {
    calls: string;
    agents: string;
    minutes: string;
    support: string;
  };
  popular?: boolean;
  color: string;
  icon: any;
}

const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: "forever",
    description: "Perfect for testing and small projects",
    features: [
      "Basic voice agents",
      "Standard voices (gTTS)",
      "Email support",
      "Basic analytics",
      "Community support"
    ],
    limits: {
      calls: "50 calls/month",
      agents: "2 agents",
      minutes: "100 minutes/month",
      support: "Email support"
    },
    color: "border-gray-200",
    icon: Users
  },
  {
    id: "starter",
    name: "Starter",
    price: 999,
    period: "month",
    description: "Great for small businesses and startups",
    features: [
      "Everything in Free",
      "Premium voices (ElevenLabs)",
      "Advanced analytics",
      "Priority support",
      "Custom greetings",
      "Call recordings"
    ],
    limits: {
      calls: "500 calls/month",
      agents: "5 agents",
      minutes: "1,000 minutes/month",
      support: "Priority email support"
    },
    popular: true,
    color: "border-primary",
    icon: Zap
  },
  {
    id: "pro",
    name: "Professional",
    price: 2999,
    originalPrice: 3999,
    period: "month",
    description: "Perfect for growing businesses",
    features: [
      "Everything in Starter",
      "Unlimited agents",
      "Advanced integrations",
      "Custom voice training",
      "API access",
      "Webhook support",
      "24/7 phone support"
    ],
    limits: {
      calls: "2,000 calls/month",
      agents: "Unlimited",
      minutes: "5,000 minutes/month",
      support: "24/7 phone support"
    },
    color: "border-purple-500",
    icon: Crown
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 9999,
    period: "month",
    description: "For large organizations with custom needs",
    features: [
      "Everything in Pro",
      "Unlimited everything",
      "Custom deployment",
      "Dedicated support manager",
      "SLA guarantee",
      "Custom integrations",
      "On-premise option"
    ],
    limits: {
      calls: "Unlimited",
      agents: "Unlimited",
      minutes: "Unlimited",
      support: "Dedicated support manager"
    },
    color: "border-gold-500",
    icon: Star
  }
];

export default function Billing() {
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async (planId: string) => {
    setLoading(true);
    setSelectedPlan(planId);

    try {
      // TODO: Integrate with Razorpay
      // For now, show a placeholder
      toast({
        title: "Payment Integration Coming Soon",
        description: `Selected ${PRICING_PLANS.find(p => p.id === planId)?.name} plan. Razorpay integration will be added soon.`,
      });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      setSelectedPlan(null);
    }
  };

  const getYearlyPrice = (monthlyPrice: number) => {
    return Math.floor(monthlyPrice * 12 * 0.8); // 20% discount for yearly
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Choose Your Plan
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              Scale your AI voice agents with flexible pricing
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-8">
              <span className={`text-sm ${billingCycle === 'monthly' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                Monthly
              </span>
              <button
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  billingCycle === 'yearly' ? 'bg-primary' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={`text-sm ${billingCycle === 'yearly' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                Yearly
              </span>
              {billingCycle === 'yearly' && (
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  Save 20%
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRICING_PLANS.map((plan) => {
            const Icon = plan.icon;
            const price = billingCycle === 'yearly' ? getYearlyPrice(plan.price) : plan.price;
            const period = billingCycle === 'yearly' ? 'year' : plan.period;
            
            return (
              <Card key={plan.id} className={`relative p-6 ${plan.color} ${plan.popular ? 'ring-2 ring-primary' : ''}`}>
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
                    Most Popular
                  </Badge>
                )}
                
                <div className="text-center mb-6">
                  <Icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                  <h3 className="text-xl font-bold text-foreground mb-2">{plan.name}</h3>
                  <div className="mb-2">
                    <span className="text-3xl font-bold text-foreground">₹{price.toLocaleString()}</span>
                    {plan.originalPrice && billingCycle === 'monthly' && (
                      <span className="text-lg text-muted-foreground line-through ml-2">
                        ₹{plan.originalPrice.toLocaleString()}
                      </span>
                    )}
                    <span className="text-muted-foreground">/{period}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </div>

                {/* Limits */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-primary" />
                    <span>{plan.limits.calls}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Bot className="h-4 w-4 text-primary" />
                    <span>{plan.limits.agents}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <IndianRupee className="h-4 w-4 text-primary" />
                    <span>{plan.limits.minutes}</span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-2 mb-6">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <Button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={loading && selectedPlan === plan.id}
                  className={`w-full ${plan.popular ? 'bg-primary hover:bg-primary/90' : ''}`}
                  variant={plan.id === 'free' ? 'outline' : 'default'}
                >
                  {loading && selectedPlan === plan.id ? (
                    <>
                      <CreditCard className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      {plan.id === 'free' ? 'Current Plan' : 'Upgrade Now'}
                    </>
                  )}
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Cost Calculator */}
        <div className="mt-16">
          <Card className="p-8 bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20">
            <h3 className="text-2xl font-bold text-foreground mb-4 text-center">
              Cost Calculator
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-primary mb-2">₹1.70</div>
                <div className="text-sm text-muted-foreground">Per minute cost</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Includes STT + LLM + TTS + Phone
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">₹102</div>
                <div className="text-sm text-muted-foreground">Per hour cost</div>
                <div className="text-xs text-muted-foreground mt-1">
                  60 minutes × ₹1.70
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary mb-2">₹2,448</div>
                <div className="text-sm text-muted-foreground">Per day cost (24h)</div>
                <div className="text-xs text-muted-foreground mt-1">
                  24 hours × ₹102
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h3 className="text-2xl font-bold text-foreground mb-8 text-center">
            Frequently Asked Questions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h4 className="font-semibold text-foreground mb-2">How is usage calculated?</h4>
              <p className="text-sm text-muted-foreground">
                Usage is calculated based on actual call minutes. Each minute includes STT, LLM processing, TTS, and phone costs.
              </p>
            </Card>
            <Card className="p-6">
              <h4 className="font-semibold text-foreground mb-2">Can I change plans anytime?</h4>
              <p className="text-sm text-muted-foreground">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </Card>
            <Card className="p-6">
              <h4 className="font-semibold text-foreground mb-2">What payment methods do you accept?</h4>
              <p className="text-sm text-muted-foreground">
                We accept all major credit/debit cards, UPI, net banking, and wallets through Razorpay.
              </p>
            </Card>
            <Card className="p-6">
              <h4 className="font-semibold text-foreground mb-2">Is there a free trial?</h4>
              <p className="text-sm text-muted-foreground">
                Yes! The Free plan includes 50 calls and 100 minutes per month to get you started.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}