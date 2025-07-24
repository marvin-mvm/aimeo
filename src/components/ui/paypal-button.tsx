import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

interface PayPalButtonProps {
  tier: 'starter' | 'paid';
  userId?: string;
  onSuccess?: () => void;
}

export const PayPalButton = ({ tier, userId, onSuccess }: PayPalButtonProps) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handlePayPalCheckout = async () => {
    if (!userId) {
      toast({
        title: "Authentication Required",
        description: "Please log in to subscribe",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-paypal-order', {
        body: { tier, userId }
      });

      if (error) throw error;

      if (data.approvalUrl) {
        // Redirect to PayPal for approval
        window.location.href = data.approvalUrl;
      } else {
        throw new Error('No approval URL received from PayPal');
      }
    } catch (error) {
      console.error('PayPal checkout error:', error);
      toast({
        title: "Payment Error",
        description: "Failed to initiate PayPal checkout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const tierDetails = {
    starter: { name: 'Starter Plan', price: '$7/month', credits: '100 additional credits' },
    paid: { name: 'Pro Plan', price: '$29.99/month', credits: '500 additional credits' }
  };

  const details = tierDetails[tier];

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-semibold">{details.name}</h3>
        <p className="text-2xl font-bold text-primary">{details.price}</p>
        <p className="text-sm text-muted-foreground">{details.credits}</p>
      </div>
      
      <Button
        onClick={handlePayPalCheckout}
        disabled={loading}
        className="w-full bg-[#0070ba] hover:bg-[#005ea6] text-white"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          `Subscribe with PayPal`
        )}
      </Button>
    </div>
  );
};