-- Flyway migration V4: add voter_email_hash column to ratings

ALTER TABLE ratings
ADD COLUMN IF NOT EXISTS voter_email_hash VARCHAR(128);

CREATE INDEX IF NOT EXISTS idx_ratings_voter_email_hash ON ratings(voter_email_hash);

