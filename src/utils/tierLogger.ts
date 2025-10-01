// Structured logging utility for tier management
// Provides comprehensive logging for debugging tier issues

interface TierLogEvent {
  type: 'tier_change' | 'sync_attempt' | 'sync_success' | 'sync_failure' | 'credit_update' | 'upgrade_prompt_shown' | 'upgrade_prompt_suppressed';
  timestamp: number;
  data: any;
}

class TierLogger {
  private events: TierLogEvent[] = [];
  private maxEvents = 100; // Keep last 100 events

  log(type: TierLogEvent['type'], data: any) {
    const event: TierLogEvent = {
      type,
      timestamp: Date.now(),
      data
    };

    this.events.push(event);
    
    // Keep only last maxEvents
    if (this.events.length > this.maxEvents) {
      this.events.shift();
    }

    // Console log in development
    if (import.meta.env.DEV) {
      console.log(`[TierLogger] ${type}:`, data);
    }

    // Store in sessionStorage for debugging
    try {
      sessionStorage.setItem('tier_logs', JSON.stringify(this.events.slice(-20)));
    } catch (e) {
      // Ignore storage errors
    }
  }

  getEvents(type?: TierLogEvent['type']): TierLogEvent[] {
    if (type) {
      return this.events.filter(e => e.type === type);
    }
    return this.events;
  }

  getRecentEvents(count: number = 10): TierLogEvent[] {
    return this.events.slice(-count);
  }

  clear() {
    this.events = [];
    sessionStorage.removeItem('tier_logs');
  }

  // Analytics-style logging
  trackUpgradePromptShown(reason: string, userTier: string) {
    this.log('upgrade_prompt_shown', {
      reason: reason.substring(0, 100),
      userTier,
      timestamp: new Date().toISOString()
    });
  }

  trackUpgradePromptSuppressed(reason: string, userTier: string) {
    this.log('upgrade_prompt_suppressed', {
      reason,
      userTier,
      timestamp: new Date().toISOString()
    });
  }

  trackTierChange(oldTier: string, newTier: string, subscriptionStatus: string) {
    this.log('tier_change', {
      oldTier,
      newTier,
      subscriptionStatus,
      timestamp: new Date().toISOString()
    });
  }

  trackSyncAttempt(reason: string) {
    this.log('sync_attempt', {
      reason,
      timestamp: new Date().toISOString()
    });
  }

  trackSyncSuccess(data: any) {
    this.log('sync_success', {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  trackSyncFailure(error: string) {
    this.log('sync_failure', {
      error,
      timestamp: new Date().toISOString()
    });
  }

  trackCreditUpdate(oldCredits: number, newCredits: number, tier: string) {
    this.log('credit_update', {
      oldCredits,
      newCredits,
      tier,
      timestamp: new Date().toISOString()
    });
  }
}

export const tierLogger = new TierLogger();
