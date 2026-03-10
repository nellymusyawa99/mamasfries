-- Add column to store M-Pesa CheckoutRequestID for matching callbacks
ALTER TABLE orders ADD COLUMN IF NOT EXISTS mpesa_checkout_request_id TEXT;
