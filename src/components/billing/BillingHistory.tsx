import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Receipt, Calendar, DollarSign, XCircle, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getTierPrice, getTierConfig } from "@/config/tierConfig";

interface PaymentTransaction {
  id: string;
  action_type: string;
  action_metadata: any;
  created_at: string;
  amount_paid?: number;
}

export const BillingHistory = () => {
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('credit_transactions')
          .select('*')
          .eq('user_id', user.id)
          .in('action_type', [
            'tier_upgrade', 
            'payment_success', 
            'payment_failed', 
            'payment_pending',
            'subscription_created',
            'subscription_renewed',
            'subscription_cancelled',
            'subscription_suspended'
          ])
          .order('created_at', { ascending: false })
          .limit(50);

        if (error) {
          console.error('Error fetching payment transactions:', error);
          return;
        }

        // Enhanced deduplication logic to catch functionally identical records
        const uniquePayments = (data || []).filter((payment, index, array) => {
          // For tier upgrades, payments, and subscriptions, deduplicate by action_type + metadata only (ignore timestamp)
          // This catches duplicate webhook/function calls that happen within minutes of each other
          if (['tier_upgrade', 'payment_success', 'subscription_created', 'subscription_renewed', 'payment_failed'].includes(payment.action_type)) {
            const paymentKey = `${payment.action_type}-${JSON.stringify(payment.action_metadata)}`;
            
            const firstIndex = array.findIndex(p => {
              if (!['tier_upgrade', 'payment_success', 'subscription_created', 'subscription_renewed', 'payment_failed'].includes(p.action_type)) return false;
              const pKey = `${p.action_type}-${JSON.stringify(p.action_metadata)}`;
              return pKey === paymentKey;
            });
            
            return index === firstIndex;
          }
          
          // For other action types, use the original logic (include timestamp)
          const paymentKey = `${payment.action_type}-${payment.created_at}-${JSON.stringify(payment.action_metadata)}`;
          
          const firstIndex = array.findIndex(p => {
            const pKey = `${p.action_type}-${p.created_at}-${JSON.stringify(p.action_metadata)}`;
            return pKey === paymentKey;
          });
          
          return index === firstIndex;
        });
        
        setPayments(uniquePayments);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentDescription = (payment: PaymentTransaction) => {
    const paymentType = payment.action_metadata?.payment_type;
    
    switch (payment.action_type) {
      case 'tier_upgrade':
        return `Subscription upgrade to ${payment.action_metadata?.new_tier || 'paid'} tier`;
      case 'payment_success':
        return paymentType === 'initial' ? 'Initial payment processed' : 'Payment processed successfully';
      case 'subscription_renewed':
        return 'Subscription renewed - Monthly payment';
      case 'payment_failed':
        const reason = payment.action_metadata?.failure_reason;
        return reason ? `Payment ${reason}` : 'Payment failed';
      case 'payment_pending':
        return 'Payment pending';
      case 'subscription_created':
        return 'Subscription created';
      case 'subscription_cancelled':
        return 'Subscription cancelled';
      case 'subscription_suspended':
        return 'Subscription suspended';
      default:
        return payment.action_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const getPaymentAmount = (payment: PaymentTransaction) => {
    // First priority: Use amount_paid if available (preserves historical accuracy)
    if (payment.amount_paid !== null && payment.amount_paid !== undefined) {
      return `$${payment.amount_paid.toFixed(2)}`;
    }
    
    // Second priority: Use explicit amount in metadata
    if (payment.action_metadata?.amount) {
      return `$${payment.action_metadata.amount}`;
    }
    
    // Third priority: Dynamic tier pricing (for legacy records without amount_paid)
    if (payment.action_metadata?.new_tier) {
      const tierPrice = getTierPrice(payment.action_metadata.new_tier);
      if (tierPrice !== undefined) {
        const tierConfig = getTierConfig(payment.action_metadata.new_tier);
        const currency = tierConfig.currency || 'USD';
        const currencySymbol = currency === 'USD' ? '$' : currency;
        return `${currencySymbol}${tierPrice.toFixed(2)}`;
      }
    }
    
    return '-';
  };

  const getPaymentStatus = (payment: PaymentTransaction) => {
    if (payment.action_type === 'payment_failed') {
      return { icon: XCircle, color: 'text-red-600', label: 'Failed' };
    }
    if (payment.action_type === 'subscription_cancelled' || payment.action_type === 'subscription_suspended') {
      return { icon: XCircle, color: 'text-orange-600', label: 'Cancelled' };
    }
    if (payment.action_type === 'payment_pending') {
      return { icon: Calendar, color: 'text-yellow-600', label: 'Pending' };
    }
    if (payment.action_type === 'tier_upgrade' || 
        payment.action_type === 'payment_success' || 
        payment.action_type === 'subscription_renewed') {
      return { icon: CheckCircle, color: 'text-green-600', label: 'Success' };
    }
    return { icon: Calendar, color: 'text-blue-600', label: 'Processed' };
  };

  const getPayPalReference = (payment: PaymentTransaction) => {
    return payment.action_metadata?.subscription_id || 
           payment.action_metadata?.paypal_subscription_id || 
           payment.action_metadata?.transaction_id ||
           null;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Billing History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-sm text-muted-foreground">Loading billing history...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Billing History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {payments.length === 0 ? (
          <div className="text-center py-8">
            <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No billing history available</p>
            <p className="text-xs text-muted-foreground">
              Your payment transactions and billing events will appear here
            </p>
          </div>
        ) : (
          <ScrollArea className="h-80 w-full">
            <div className="space-y-3 pr-4">
              {payments.map((payment) => {
                const status = getPaymentStatus(payment);
                const StatusIcon = status.icon;
                const paypalRef = getPayPalReference(payment);
                
                return (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <StatusIcon className={`h-4 w-4 ${status.color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {getPaymentDescription(payment)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(payment.created_at)}
                        </p>
                        {paypalRef && (
                          <p className="text-xs text-muted-foreground font-mono">
                            PayPal: {paypalRef}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {getPaymentAmount(payment)}
                      </p>
                      <p className={`text-xs ${status.color}`}>
                        {status.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};