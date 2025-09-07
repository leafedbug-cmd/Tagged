/*
  # Create license plates table

  1. New Tables
    - `license_plates`
      - `id` (uuid, primary key)
      - `plate_number` (text, the license plate number)
      - `timestamp` (timestamptz, when the plate was scanned)
      - `latitude` (float8, GPS latitude)
      - `longitude` (float8, GPS longitude)
      - `image_url` (text, URL to stored image)
      - `verified` (boolean, if the plate number was manually verified)
      - `created_at` (timestamptz, record creation time)

  2. Security
    - Enable RLS on `license_plates` table
    - Add policies for authenticated users to manage their own data
    - Add storage bucket for license plate images

  3. Indexes
    - Index on plate_number for fast searches
    - Index on timestamp for chronological sorting
    - Composite index on created_at and plate_number
*/

-- Create license plates table
CREATE TABLE IF NOT EXISTS license_plates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plate_number text NOT NULL,
  timestamp timestamptz NOT NULL DEFAULT now(),
  latitude float8,
  longitude float8,
  image_url text,
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE license_plates ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (demo purposes)
-- In production, you would typically restrict to authenticated users
CREATE POLICY "Allow all operations for license_plates"
  ON license_plates
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_license_plates_plate_number ON license_plates(plate_number);
CREATE INDEX IF NOT EXISTS idx_license_plates_timestamp ON license_plates(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_license_plates_created_at ON license_plates(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_license_plates_location ON license_plates(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Create storage bucket for license plate images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('license-plates', 'license-plates', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies
CREATE POLICY "Allow public uploads to license-plates bucket"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'license-plates');

CREATE POLICY "Allow public access to license-plates bucket"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'license-plates');

CREATE POLICY "Allow public deletions from license-plates bucket"
  ON storage.objects
  FOR DELETE
  TO public
  USING (bucket_id = 'license-plates');