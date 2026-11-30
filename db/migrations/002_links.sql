CREATE TABLE IF NOT EXISTS links (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  original_url text NOT NULL CHECK (char_length(original_url) BETWEEN 1 AND 2048),
  code text UNIQUE,
  clicks integer NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_links_code ON links (code);