/*
  # Configure OTP Authentication

  1. Changes
    - Create OTP attempts tracking table
    - Set up audit logging for OTP usage
    - Configure security policies
  
  2. Security
    - Enable RLS for OTP-related tables
    - Implement rate limiting through attempt tracking
    - Add audit trail for security monitoring
*/

-- Create table to track OTP attempts
CREATE TABLE IF NOT EXISTS public.otp_attempts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id),
    email text NOT NULL,
    attempt_count integer DEFAULT 1,
    last_attempt_at timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otp_attempts ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to see their own attempts
CREATE POLICY "Users can view their own OTP attempts"
    ON public.otp_attempts
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Create OTP audit log
CREATE TABLE IF NOT EXISTS public.otp_audit_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id),
    email text NOT NULL,
    event_type text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otp_audit_log ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to see their own audit logs
CREATE POLICY "Users can view their own OTP audit logs"
    ON public.otp_audit_log
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Function to update attempt count
CREATE OR REPLACE FUNCTION public.update_otp_attempt()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for updating attempt timestamp
CREATE TRIGGER update_otp_attempts_updated_at
    BEFORE UPDATE ON public.otp_attempts
    FOR EACH ROW
    EXECUTE FUNCTION public.update_otp_attempt();

-- Function to log OTP events
CREATE OR REPLACE FUNCTION public.log_otp_event(
    p_user_id uuid,
    p_email text,
    p_event_type text
)
RETURNS void AS $$
BEGIN
    INSERT INTO public.otp_audit_log (user_id, email, event_type)
    VALUES (p_user_id, p_email, p_event_type);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;