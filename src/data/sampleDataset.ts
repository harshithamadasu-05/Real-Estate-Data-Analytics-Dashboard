import { PropertyRecord, PropertyStatus, PropertyType } from '../types/realEstate';

export const SAMPLE_DATASET_NOTICE =
  'Synthetic Sample Dataset (240 simulated records generated deterministically for portfolio demonstration — not actual MLS market transactions).';

interface CityProfile {
  name: string;
  basePricePerSqFt: number;
  volatility: number;
  weight: number;
}

const CITY_PROFILES: CityProfile[] = [
  { name: 'Austin, TX', basePricePerSqFt: 315, volatility: 0.22, weight: 1.1 },
  { name: 'Seattle, WA', basePricePerSqFt: 485, volatility: 0.24, weight: 1.0 },
  { name: 'Miami, FL', basePricePerSqFt: 440, volatility: 0.28, weight: 1.0 },
  { name: 'Denver, CO', basePricePerSqFt: 355, volatility: 0.2, weight: 0.95 },
  { name: 'Boston, MA', basePricePerSqFt: 540, volatility: 0.25, weight: 0.9 },
  { name: 'Nashville, TN', basePricePerSqFt: 285, volatility: 0.19, weight: 0.9 },
  { name: 'Phoenix, AZ', basePricePerSqFt: 255, volatility: 0.18, weight: 1.0 },
  { name: 'Raleigh, NC', basePricePerSqFt: 268, volatility: 0.17, weight: 0.85 },
];

interface TypeProfile {
  type: PropertyType;
  minBeds: number;
  maxBeds: number;
  minSqFt: number;
  maxSqFt: number;
  priceMultiplier: number;
}

const TYPE_PROFILES: TypeProfile[] = [
  {
    type: 'Single Family',
    minBeds: 3,
    maxBeds: 5,
    minSqFt: 1650,
    maxSqFt: 3400,
    priceMultiplier: 1.0,
  },
  {
    type: 'Condo',
    minBeds: 1,
    maxBeds: 3,
    minSqFt: 720,
    maxSqFt: 1750,
    priceMultiplier: 1.08,
  },
  {
    type: 'Townhouse',
    minBeds: 2,
    maxBeds: 4,
    minSqFt: 1300,
    maxSqFt: 2350,
    priceMultiplier: 0.96,
  },
  {
    type: 'Multi-Family',
    minBeds: 4,
    maxBeds: 6,
    minSqFt: 2400,
    maxSqFt: 4500,
    priceMultiplier: 0.92,
  },
  {
    type: 'Luxury Villa',
    minBeds: 4,
    maxBeds: 6,
    minSqFt: 3300,
    maxSqFt: 6200,
    priceMultiplier: 1.38,
  },
];

// Deterministic PRNG (Mulberry32) so sample data is stable across renders and tests
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function generateSyntheticRealEstateDataset(count = 240): PropertyRecord[] {
  const rand = createSeededRandom(20260417);
  const records: PropertyRecord[] = [];

  // Date span: Jan 2025 through Jun 2026 (18 months) with seasonal spring/summer lift
  const months: Array<{ year: number; month: number; seasonalBoost: number }> = [];
  for (let i = 0; i < 18; i++) {
    const year = 2025 + Math.floor(i / 12);
    const month = (i % 12) + 1;
    // Spring/Summer (Apr-Aug) higher sales velocity
    const seasonalBoost = month >= 4 && month <= 8 ? 1.07 : month === 12 || month === 1 ? 0.94 : 1.0;
    months.push({ year, month, seasonalBoost });
  }

  for (let idx = 0; idx < count; idx++) {
    const city = CITY_PROFILES[Math.floor(rand() * CITY_PROFILES.length)];

    // Weighted property type selection
    const typeRoll = rand();
    let typeProfile: TypeProfile;
    if (typeRoll < 0.36) typeProfile = TYPE_PROFILES[0]; // Single Family
    else if (typeRoll < 0.62) typeProfile = TYPE_PROFILES[1]; // Condo
    else if (typeRoll < 0.81) typeProfile = TYPE_PROFILES[2]; // Townhouse
    else if (typeRoll < 0.92) typeProfile = TYPE_PROFILES[3]; // Multi-Family
    else typeProfile = TYPE_PROFILES[4]; // Luxury Villa

    const bedrooms =
      typeProfile.minBeds +
      Math.floor(rand() * (typeProfile.maxBeds - typeProfile.minBeds + 1));

    const bathroomDelta = rand() > 0.45 ? 0 : rand() > 0.5 ? -0.5 : 1;
    const bathrooms = clamp(
      Math.round((bedrooms * 0.75 + 0.5 + bathroomDelta) * 2) / 2,
      1,
      5.5
    );

    const bedProgress =
      typeProfile.maxBeds === typeProfile.minBeds
        ? 0.5
        : (bedrooms - typeProfile.minBeds) / (typeProfile.maxBeds - typeProfile.minBeds);
    const areaSpan = typeProfile.maxSqFt - typeProfile.minSqFt;
    const rawArea =
      typeProfile.minSqFt + areaSpan * (0.25 + bedProgress * 0.55 + (rand() - 0.5) * 0.3);
    const areaSqFt = Math.round(clamp(rawArea, typeProfile.minSqFt, typeProfile.maxSqFt) / 10) * 10;

    // Pick month with subtle seasonality weighting
    let monthIdx = Math.floor(rand() * months.length);
    if (rand() < 0.25) {
      // Bias slightly toward spring/summer peak months
      const springMonths = [3, 4, 5, 6, 7, 15, 16, 17];
      monthIdx = springMonths[Math.floor(rand() * springMonths.length)];
    }
    const mInfo = months[monthIdx];
    const maxDay = new Date(mInfo.year, mInfo.month, 0).getDate();
    const day = 1 + Math.floor(rand() * maxDay);
    const saleDate = `${mInfo.year}-${String(mInfo.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const marketTrendFactor = 1 + monthIdx * 0.0045;
    const noise = 1 + (rand() - 0.5) * city.volatility * 2;
    const rawPricePerSqFt =
      city.basePricePerSqFt *
      typeProfile.priceMultiplier *
      mInfo.seasonalBoost *
      marketTrendFactor *
      noise;

    const rawPrice = areaSqFt * rawPricePerSqFt;
    const price = Math.round(rawPrice / 500) * 500;
    const pricePerSqFt = Number((price / areaSqFt).toFixed(2));

    const statusRoll = rand();
    let status: PropertyStatus;
    if (statusRoll < 0.68) status = 'Sold';
    else if (statusRoll < 0.84) status = 'Pending';
    else status = 'Active';

    records.push({
      Property_ID: `SYN-${String(1001 + idx).padStart(4, '0')}`,
      Location: city.name,
      Property_Type: typeProfile.type,
      Bedrooms: bedrooms,
      Bathrooms: bathrooms,
      Area_SqFt: areaSqFt,
      Price: price,
      Price_Per_SqFt: pricePerSqFt,
      Sale_Date: saleDate,
      Status: status,
    });
  }

  return records;
}

export const SAMPLE_REAL_ESTATE_DATA: PropertyRecord[] = generateSyntheticRealEstateDataset(240);
