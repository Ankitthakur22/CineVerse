/*
# [Operation Name]
Add price column to movies table

## Query Description: [This operation adds a 'price' column to the 'movies' table to store the ticket price for each movie. It sets a default value for existing records to prevent data inconsistencies. This change is essential for the booking and payment functionality.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Medium"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- Table(s) affected: public.movies
- Column(s) added: price (numeric)

## Security Implications:
- RLS Status: [Enabled]
- Policy Changes: [Yes]
- Auth Requirements: [None for this migration]

## Performance Impact:
- Indexes: [None]
- Triggers: [None]
- Estimated Impact: [Low. The table size will increase slightly. Queries on the new column will be slower until an index is added, if needed.]
*/

-- Add the price column with a default value for existing movies
ALTER TABLE public.movies
ADD COLUMN price NUMERIC(10, 2) NOT NULL DEFAULT 12.99;

-- The existing RLS policy for reading movies might not include the new 'price' column.
-- We'll drop and re-create it to ensure all columns are selectable by authenticated and anonymous users.
DROP POLICY IF EXISTS "Enable read access for all users" ON public.movies;

CREATE POLICY "Enable read access for all users"
ON public.movies
FOR SELECT
USING (true);
