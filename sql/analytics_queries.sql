-- Analytical SQL Queries for Real Estate Market Intelligence

-- 1. Executive Portfolio KPIs
SELECT
  COUNT(*) AS total_properties,
  SUM(CASE WHEN Status = 'Sold' THEN 1 ELSE 0 END) AS total_sales,
  ROUND(AVG(Price), 2) AS avg_property_price,
  ROUND(AVG(Price_Per_SqFt), 2) AS avg_price_per_sqft,
  SUM(CASE WHEN Status = 'Sold' THEN Price ELSE 0 END) AS total_closed_revenue
FROM properties;

-- 2. Average Property Price & Closed Revenue by Location
SELECT
  Location,
  COUNT(*) AS listings,
  SUM(CASE WHEN Status = 'Sold' THEN 1 ELSE 0 END) AS sold_units,
  ROUND(AVG(Price), 2) AS avg_price,
  ROUND(AVG(Price_Per_SqFt), 2) AS avg_price_per_sqft,
  SUM(CASE WHEN Status = 'Sold' THEN Price ELSE 0 END) AS closed_revenue
FROM properties
GROUP BY Location
ORDER BY avg_price DESC;

-- 3. Monthly Sales Velocity & Revenue Trend (YYYY-MM)
SELECT
  SUBSTR(CAST(Sale_Date AS VARCHAR(10)), 1, 7) AS sale_month,
  COUNT(*) AS total_listings,
  SUM(CASE WHEN Status = 'Sold' THEN 1 ELSE 0 END) AS sold_units,
  SUM(CASE WHEN Status = 'Sold' THEN Price ELSE 0 END) AS monthly_revenue
FROM properties
GROUP BY SUBSTR(CAST(Sale_Date AS VARCHAR(10)), 1, 7)
ORDER BY sale_month ASC;

-- 4. Sales Performance by Property Type
SELECT
  Property_Type,
  COUNT(*) AS total_listings,
  SUM(CASE WHEN Status = 'Sold' THEN 1 ELSE 0 END) AS sold_units,
  ROUND(AVG(Price), 2) AS avg_price,
  SUM(CASE WHEN Status = 'Sold' THEN Price ELSE 0 END) AS closed_revenue
FROM properties
GROUP BY Property_Type
ORDER BY closed_revenue DESC;

-- 5. Top 10 Properties by Price per Square Foot
SELECT
  Property_ID,
  Location,
  Property_Type,
  Bedrooms,
  Area_SqFt,
  Price,
  Price_Per_SqFt,
  Status
FROM properties
ORDER BY Price_Per_SqFt DESC
LIMIT 10;
