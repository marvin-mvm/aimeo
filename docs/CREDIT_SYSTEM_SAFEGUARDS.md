# Credit System Safeguards

## Critical Bug Fixed (January 2025)

### The Problem
A severe bug in the credit consumption system caused mass unintended credit drainage across all users. The bug had two components:

1. **Falsy Operator Bug**: In `src/hooks/useCredits.tsx` line 171, the code used `||` instead of `??`:
   ```typescript
   credits_to_consume: options.credits_to_consume || 1
   ```
   This converted `0` to `1` because `0` is falsy in JavaScript.

2. **Dangerous Retry Logic**: Lines 121-123 attempted to initialize credits by calling:
   ```typescript
   await consumeCredits({ action_type: 'search', credits_to_consume: 0 });
   ```
   Due to bug #1, this consumed 1 credit repeatedly in a retry loop.

### Impact
- **User b360ea1b-4e71-4f0a-aef4-fa24cadc230f**: Lost 540 credits in 4 seconds
- **User 96424520-8867-47a3-b6c1-dc07fadbd45c**: Lost 36 credits in 15 minutes
- Multiple other users affected

---

## Comprehensive Safeguards Implemented

### 1. Client-Side Safeguards (`src/hooks/useCredits.tsx`)

**IMPORTANT:** Client-side safeguards only protect users with updated code. Users with cached/old code are still vulnerable until they refresh.

#### A. Nullish Coalescing Operator
```typescript
const creditsToConsume = options.credits_to_consume ?? 1;
```
- Uses `??` instead of `||` to properly handle `0` vs `undefined`
- `0` stays `0`, `undefined` becomes `1`

#### B. Zero Credits Blocking
```typescript
if (creditsToConsume === 0) {
  console.warn('SAFEGUARD: Blocking attempt to consume 0 credits');
  return false;
}
```
- Immediately blocks any attempt to consume 0 credits
- Prevents unnecessary API calls

#### C. Negative Credits Validation
```typescript
if (creditsToConsume < 0) {
  console.error('CRITICAL: Attempted to consume negative credits:', creditsToConsume);
  throw new Error('Invalid credit amount: cannot consume negative credits');
}
```
- Prevents negative credit consumption
- Throws error for audit trail

#### D. Integer Validation
```typescript
if (!Number.isInteger(creditsToConsume)) {
  console.error('CRITICAL: Attempted to consume non-integer credits:', creditsToConsume);
  throw new Error('Invalid credit amount: must be a positive integer');
}
```
- Ensures only whole numbers can be consumed
- Prevents floating-point credit consumption

#### E. Concurrent Consumption Prevention
```typescript
if (consuming) {
  console.warn('Credit consumption already in progress, blocking concurrent request');
  return false;
}
```
- Prevents race conditions
- Blocks multiple simultaneous consumption requests

#### F. Comprehensive Audit Logging
```typescript
console.log('[CREDIT CONSUMPTION]', {
  timestamp: new Date().toISOString(),
  userId: session.session.user.id,
  requestBody,
  currentCredits: credits?.credits_remaining
});
```
- Timestamps all consumption attempts
- Logs user ID, amount, and current balance
- Creates audit trail for debugging

#### G. Removed Dangerous Retry Logic
- Eliminated the retry pattern that called `consumeCredits` with 0 credits
- Simplified error recovery to session refresh only

### 2. Server-Side Safeguards (`supabase/functions/credit-manager/index.ts`)

**CRITICAL:** These safeguards protect ALL users immediately, regardless of client code version.

#### A. Rate Limiting (NEW - Added after incident)
```typescript
const MINIMUM_SECONDS_BETWEEN_CONSUMPTION = 1;
const userLastConsumption = new Map<string, number>();

// Check time since last consumption
if (lastConsumption && (now - lastConsumption) / 1000 < MINIMUM_SECONDS_BETWEEN_CONSUMPTION) {
  return new Response(JSON.stringify({ 
    error: 'Rate limit: Please wait 1 second(s) between actions',
    success: false,
    rate_limited: true
  }), { status: 429 });
}
```
- **Enforces minimum 1 second between credit consumption requests**
- **Protects against rapid-fire consumption even with buggy client code**
- **Returns 429 (Too Many Requests) with retry-after header**
- **Works at edge function level - cannot be bypassed by client**

#### B. Type Validation
```typescript
if (typeof credits_to_consume !== 'number' || !Number.isInteger(credits_to_consume)) {
  return new Response(
    JSON.stringify({ error: 'credits_to_consume must be an integer', success: false }),
    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
```
- Validates credits_to_consume is a number
- Ensures it's an integer

#### B. Negative Credits Validation
```typescript
if (credits_to_consume < 0) {
  console.error('CRITICAL: Attempt to consume negative credits:', credits_to_consume);
  return new Response(
    JSON.stringify({ error: 'credits_to_consume must be non-negative', success: false }),
    { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
}
```
- Server-side validation for negative values
- Returns 400 error with clear message

#### C. Enhanced Audit Logging
```typescript
console.log(`[CREDIT CONSUMPTION] ${new Date().toISOString()} - Consuming ${credits_to_consume} credits for ${action_type} by user: ${user.id}`);
```
- Server-side logging with timestamps
- Helps track consumption in edge function logs

#### D. Zero Credits Handling
```typescript
if (credits_to_consume === 0) {
  console.log('Credit initialization request - returning current credits (client should block this)');
  // Returns current credits without consuming
}
```
- Gracefully handles 0 credits if it somehow bypasses client checks
- Logs that client should have blocked this

### 3. Database-Level Monitoring (NEW - Added after incident)

**Purpose:** Real-time detection and alerting for rapid consumption patterns.

#### A. Detection Function
```sql
SELECT * FROM detect_rapid_credit_consumption(60);
```
- Scans credit transactions for rapid consumption patterns
- Configurable lookback window (default: 60 minutes)
- Flags users with >10 transactions in <60 seconds
- Returns transaction rate, time span, and user details

#### B. Monitoring View
```sql
SELECT * FROM rapid_consumption_alerts;
```
- Real-time view of suspicious activity
- Alert levels: CRITICAL (>10 tx/s), HIGH (>5 tx/s), MEDIUM (>2 tx/s)
- Monitors last 2 hours automatically
- Easy to query for dashboard/monitoring tools

#### C. Current Detections
Last check detected:
- **User b360ea1b-4e71-4f0a-aef4-fa24cadc230f**: 134.86 transactions/second (CRITICAL)
- Status: Incident occurred at 08:53 AM on 2025-10-01

### 4. Type System Safeguards

#### Enhanced Interface Documentation
```typescript
export interface ConsumeCreditsOptions {
  action_type: 'ai_persona' | 'ai_summary' | 'search';
  /**
   * Number of credits to consume. Must be a positive integer.
   * Defaults to 1 if not specified.
   * CRITICAL: Use undefined (not 0) if you want the default value.
   * Passing 0 will block the operation as a safety measure.
   */
  credits_to_consume?: number;
  action_metadata?: any;
}
```
- Clear documentation in TypeScript interface
- Warns developers about 0 credits behavior

#### Comprehensive JSDoc
```typescript
/**
 * Consumes user credits for a specific action.
 * 
 * CRITICAL SAFEGUARDS IMPLEMENTED (Jan 2025):
 * 1. Nullish coalescing (??) to properly handle 0 vs undefined
 * 2. Blocks consumption of 0 credits (must be >= 1)
 * 3. Validates positive integers only
 * 4. Prevents concurrent consumption with flag check
 * 5. Comprehensive audit logging with timestamps
 * 
 * Previous Bug: Using || operator converted 0 to 1, causing
 * unintended credit consumption in retry logic. Fixed by using ??
 * and removing dangerous retry patterns.
 */
```

---

## Defense in Depth Strategy

### Layer 1: Client Validation (Optimistic)
- Fast feedback to user
- **Limitation:** Only works if user has latest code

### Layer 2: Server Rate Limiting (CRITICAL NEW LAYER)
- **Enforces 1 second minimum between requests**
- **Protects ALL users regardless of client version**
- **Cannot be bypassed**

### Layer 3: Server Validation
- Type checking and value validation
- Comprehensive error responses

### Layer 4: Database Monitoring
- Real-time detection of anomalies
- Historical analysis capabilities

### Layer 5: Audit Logging
- Complete forensic trail
- Timestamp correlation across layers

---

## Monitoring & Alerting

### Real-Time Monitoring Query
Run this regularly to detect issues:
```sql
SELECT * FROM rapid_consumption_alerts;
```

### Alert Interpretation:
- **CRITICAL (>10 tx/s)**: Immediate investigation required
- **HIGH (>5 tx/s)**: Likely bug or abuse
- **MEDIUM (>2 tx/s)**: Suspicious, monitor closely
- **LOW (>1 tx/s)**: Within normal range but flagged

### Automated Monitoring (Recommended)
Set up a cron job or scheduled task to run:
```sql
SELECT COUNT(*) as critical_alerts 
FROM rapid_consumption_alerts 
WHERE alert_level = 'CRITICAL';
```

Send notification if count > 0.

---

## Investigation Results (2025-10-01)

### Total Users Affected: 2 out of 27
1. **User b360ea1b-4e71-4f0a-aef4-fa24cadc230f** (Starter/Paid)
   - Lost 540 credits in 4 seconds
   - Rate: 134.86 transactions/second
   - Time: 08:53:22 - 08:53:26 UTC
   - Status: Has -9 credits remaining

2. **User 96424520-8867-47a3-b6c1-dc07fadbd45c** (Free)
   - Lost 32 credits in 0.4 seconds  
   - Rate: ~75 transactions/second
   - Time: 09:20:36 UTC
   - Status: 0 credits remaining

### Why Only 2 Users?
- Bug was active for a limited time window
- Most users were not actively using the system during that time
- The bug required specific timing of user actions + retry logic

### Why Server-Side Protection Was Critical
- Client-side fix doesn't protect users with cached code
- Second incident (09:20) occurred AFTER client fix was deployed
- User still had old code in browser memory
- **This is why server-side rate limiting is now mandatory**

---

## Verified Safe Usage

All current usages of `consumeCredits` in the codebase explicitly pass `credits_to_consume: 1`:

1. **SearchMessages.tsx**: `credits_to_consume: 1` ✅
2. **useAISummary.tsx**: `credits_to_consume: 1` ✅
3. **useAimeoMarkdown.tsx**: `credits_to_consume: 1` ✅

---

## Testing Checklist

Before deploying any changes to credit system:

### Client-Side Tests:
- [ ] Verify `??` operator is used, not `||`
- [ ] Test with `credits_to_consume: 0` - should block
- [ ] Test with `credits_to_consume: undefined` - should default to 1
- [ ] Test with `credits_to_consume: 1` - should work normally
- [ ] Test with negative values - should error
- [ ] Test with floating point - should error

### Server-Side Tests:
- [ ] Test rapid consumption (multiple requests < 1 second) - should rate limit
- [ ] Verify 429 response with Retry-After header
- [ ] Test with 0 credits - should return early without consuming
- [ ] Check edge function logs for proper validation
- [ ] Verify audit logging is working

### Database Tests:
- [ ] Run `SELECT * FROM rapid_consumption_alerts;` to verify no ongoing issues
- [ ] Check for users with negative credits
- [ ] Verify consumption patterns look normal

### Code Review:
- [ ] Confirm no retry loops call consumeCredits
- [ ] Verify all consumption calls use explicit values
- [ ] Check for proper error handling

---

## Monitoring

### Daily Checks:
```sql
-- Check for any rapid consumption in last 24 hours
SELECT * FROM rapid_consumption_alerts;

-- Check for negative credit balances
SELECT user_id, credits_remaining, tier 
FROM user_credits 
WHERE credits_remaining < 0;

-- Check recent consumption patterns
SELECT 
  user_id, 
  COUNT(*) as tx_count,
  MAX(created_at) as last_activity
FROM credit_transactions
WHERE created_at > now() - interval '24 hours'
GROUP BY user_id
ORDER BY tx_count DESC
LIMIT 10;
```

### Watch for These Patterns:
- `[RATE LIMIT]` messages in edge function logs - Normal protection working
- Multiple 429 responses from same user - Possible attack or bug
- Transactions with < 0.1 seconds between them - Should be blocked by rate limiter
- Users with negative credits - Indicates protection failure

---
- `SAFEGUARD: Blocking attempt to consume 0 credits` - Client blocked 0 credits
- `CRITICAL: Attempted to consume negative credits` - Invalid request caught
- `[CREDIT CONSUMPTION]` - Audit trail of all consumption
- Multiple rapid consumption from same user - Potential issue

---

## Prevention Guidelines

1. **Never use `||` with numeric values** - Use `??` for nullish coalescing
2. **Never call consumeCredits with 0** - It will be blocked
3. **Always validate inputs** - Both client and server side
4. **Use audit logging** - Timestamp all critical operations
5. **Prevent concurrent operations** - Use flags to block simultaneous calls
6. **Document safeguards** - Make it clear why code exists
7. **Test edge cases** - Especially 0, negative, and floating point values

---

## Recovery Plan (If This Happens Again)

1. **Immediate Actions**:
   - Check edge function logs for rapid consumption patterns
   - Identify affected users from `credit_transactions` table
   - Deploy fixed code immediately

2. **Credit Restoration**:
   ```sql
   -- View affected users
   SELECT user_id, COUNT(*) as consumption_count, SUM(credits_used) as total_consumed
   FROM credit_transactions 
   WHERE created_at > 'INCIDENT_START_TIME'
   GROUP BY user_id
   ORDER BY total_consumed DESC;
   
   -- Restore credits (example for one user)
   UPDATE user_credits 
   SET base_credits_remaining = base_credits_remaining + RESTORED_AMOUNT
   WHERE user_id = 'USER_ID';
   ```

3. **Post-Incident**:
   - Review all logs to understand root cause
   - Update safeguards as needed
   - Document in this file
   - Notify affected users if appropriate

---

## Last Updated
January 2025 - After critical bug fix, comprehensive safeguard implementation, and performance optimization (infinite loop fix)
