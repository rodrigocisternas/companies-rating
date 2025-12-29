-- Flyway migration V2: seed initial companies and sample ratings

INSERT INTO companies (name, description, created_at)
VALUES
  ('ACME Corp', 'Demo company for rating tests', now()),
  ('Globex', 'Another demo company', now())
ON CONFLICT (name) DO NOTHING;

-- Insert some sample ratings referencing companies by name
INSERT INTO ratings (company_id, score, current_employee, comment, created_at)
VALUES
  ((SELECT id FROM companies WHERE name = 'ACME Corp'), 5, true, 'Excellent place to work', now()),
  ((SELECT id FROM companies WHERE name = 'ACME Corp'), 4, false, 'Good experience', now()),
  ((SELECT id FROM companies WHERE name = 'Globex'), 3, false, 'Average', now())
ON CONFLICT DO NOTHING;

