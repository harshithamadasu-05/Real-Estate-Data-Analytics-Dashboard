-- Real Estate Data Analytics Warehouse Schema
-- Compatible with PostgreSQL 14+ and SQLite 3.35+

CREATE TABLE IF NOT EXISTS properties (
  Property_ID VARCHAR(32) PRIMARY KEY,
  Location VARCHAR(100) NOT NULL,
  Property_Type VARCHAR(50) NOT NULL,
  Bedrooms INTEGER NOT NULL CHECK (Bedrooms >= 0),
  Bathrooms NUMERIC(3, 1) NOT NULL CHECK (Bathrooms >= 0),
  Area_SqFt INTEGER NOT NULL CHECK (Area_SqFt > 0),
  Price NUMERIC(14, 2) NOT NULL CHECK (Price > 0),
  Price_Per_SqFt NUMERIC(10, 2) NOT NULL CHECK (Price_Per_SqFt > 0),
  Sale_Date DATE NOT NULL,
  Status VARCHAR(20) NOT NULL CHECK (Status IN ('Sold', 'Pending', 'Active'))
);

CREATE INDEX IF NOT EXISTS idx_properties_location ON properties (Location);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties (Property_Type);
CREATE INDEX IF NOT EXISTS idx_properties_sale_date ON properties (Sale_Date);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties (Status);
