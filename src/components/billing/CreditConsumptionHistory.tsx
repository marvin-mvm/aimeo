import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Calendar, DollarSign, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Transaction {
  id: string;
  credits_used: number;
  action_type: string;
  action_metadata: any;
  created_at: string;
}

export const CreditConsumptionHistory = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('credit_transactions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20);

        if (error) {
          console.error('Error fetching transactions:', error);
          return;
        }

        // Filter out allocation changes - only show actual consumption
        const consumptionTransactions = (data || []).filter(
          (transaction) => {
            const metadata = transaction.action_metadata as any;
            return metadata?.operation !== 'allocation_change';
          }
        );

        setTransactions(consumptionTransactions);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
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

  const getTransactionDescription = (transaction: Transaction) => {
    switch (transaction.action_type) {
      case 'tier_upgrade':
        return `Upgraded to ${transaction.action_metadata?.new_tier || 'paid'} tier`;
      case 'subscription_expired':
        return 'Subscription expired';
      case 'ai_summary_generation':
        return 'AI Summary generated';
      case 'ai_markdown_generation':
        return 'AI Markdown generated';
      case 'content_analysis':
        return 'Content analysis';
      case 'link_analysis':
        return 'Link analysis';
      case 'personal_chatbot':
        return 'Personal Chatbot (Visitor)';
      default:
        return transaction.action_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const getTransactionAmount = (transaction: Transaction) => {
    if (transaction.action_type === 'tier_upgrade') {
      return transaction.action_metadata?.new_tier === 'starter' ? '$7.00' : '$0.00';
    }
    return transaction.credits_used > 0 ? `${transaction.credits_used} credits` : '-';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          Credit Consumption History
        </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-sm text-muted-foreground">Loading credit consumption history...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          Credit Consumption History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <Download className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No credit consumption history available</p>
            <p className="text-xs text-muted-foreground">
              Your credit usage and consumption events will appear here
            </p>
          </div>
        ) : (
          <div className="h-80 overflow-y-auto space-y-3">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-full">
                    {transaction.action_type === 'tier_upgrade' ? (
                      <DollarSign className="h-4 w-4 text-primary" />
                    ) : transaction.action_type === 'personal_chatbot' ? (
                      <MessageSquare className="h-4 w-4 text-primary" />
                    ) : (
                      <Calendar className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {getTransactionDescription(transaction)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(transaction.created_at)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {getTransactionAmount(transaction)}
                  </p>
                  {transaction.action_type === 'tier_upgrade' && (
                    <p className="text-xs text-green-600">Payment</p>
                  )}
                  {transaction.credits_used > 0 && (
                    <p className="text-xs text-muted-foreground">Usage</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};