CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  organization text,
  interest text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contact_submissions_name_length CHECK (char_length(name) BETWEEN 2 AND 100),
  CONSTRAINT contact_submissions_email_length CHECK (char_length(email) BETWEEN 3 AND 255),
  CONSTRAINT contact_submissions_organization_length CHECK (organization IS NULL OR char_length(organization) <= 120),
  CONSTRAINT contact_submissions_interest_valid CHECK (interest IN ('property', 'partnership', 'capital', 'general')),
  CONSTRAINT contact_submissions_message_length CHECK (char_length(message) BETWEEN 20 AND 2000)
);

GRANT ALL ON public.contact_submissions TO service_role;

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;