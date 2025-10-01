-- Add field to track consumed credits from current allocation batch
ALTER TABLE chatbot_credit_allocation
ADD COLUMN allocation_consumed integer NOT NULL DEFAULT 0;

-- Update existing records to set allocation_consumed = consumed_credits
UPDATE chatbot_credit_allocation
SET allocation_consumed = consumed_credits;

COMMENT ON COLUMN chatbot_credit_allocation.allocation_consumed IS 'Credits consumed from current allocation batch (resets when allocation changes)';
COMMENT ON COLUMN chatbot_credit_allocation.consumed_credits IS 'Cumulative monthly consumption for reporting (never decreases except monthly reset)';