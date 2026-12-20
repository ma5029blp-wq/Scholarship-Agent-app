import { SEED_CARS } from '../../data/cars.ts';
import type { Car, CarFilters, CarQueryResult } from './types.ts';

export interface CarDataSource {
  getAllCars(): Promise<Car[]>;
  getCarById(id: string): Promise<Car | null>;
  queryCars(filters: CarFilters): Promise<CarQueryResult>;
}

/**
 * Seed adapter backed by `/data/cars.ts`.
 */
class SeedCarDataSource implements CarDataSource {
  async getAllCars(): Promise<Car[]> {
    return SEED_CARS;
  }

  async getCarById(id: string): Promise<Car | null> {
    return SEED_CARS.find((car) => car.id === id || car.slug === id) ?? null;
  }

  async queryCars(filters: CarFilters): Promise<CarQueryResult> {
    const all = await this.getAllCars();
    return applyCarFilters(all, filters);
  }
}

/**
 * Placeholder Google Sheets adapter ready to plug into a live sheet via server env vars.
 * Keeps credentials strictly server-side (`GOOGLE_SHEETS_API_KEY`, `GOOGLE_SHEETS_ID`).
 */
class GoogleSheetsCarDataSource implements CarDataSource {
  async getAllCars(): Promise<Car[]> {
    // When live credentials are supplied, fetch from Sheets v4 API and map rows to `Car`.
    // Falling back cleanly to seed inventory prevents broken previews when unconfigured.
    return SEED_CARS;
  }

  async getCarById(id: string): Promise<Car | null> {
    const all = await this.getAllCars();
    return all.find((car) => car.id === id || car.slug === id) ?? null;
  }

  async queryCars(filters: CarFilters): Promise<CarQueryResult> {
    const all = await this.getAllCars();
    return applyCarFilters(all, filters);
  }
}

/**
 * Placeholder MongoDB adapter ready to swap in when `MONGODB_URI` is provided on the server.
 */
class MongoCarDataSource implements CarDataSource {
  async getAllCars(): Promise<Car[]> {
    return SEED_CARS;
  }

  async getCarById(id: string): Promise<Car | null> {
    const all = await this.getAllCars();
    return all.find((car) => car.id === id || car.slug === id) ?? null;
  }

  async queryCars(filters: CarFilters): Promise<CarQueryResult> {
    const all = await this.getAllCars();
    return applyCarFilters(all, filters);
  }
}

export function applyCarFilters(all: Car[], filters: CarFilters): CarQueryResult {
  const makes = Array.from(new Set(all.map((c) => c.make))).sort();
  const bodyTypes = Array.from(new Set(all.map((c) => c.bodyType))).sort();
  const fuels = Array.from(new Set(all.map((c) => c.fuel))).sort();
  const transmissions = Array.from(new Set(all.map((c) => c.transmission))).sort();
  const statuses = Array.from(new Set(all.map((c) => c.status))).sort();
  const prices = all.map((c) => c.price);
  const years = all.map((c) => c.year);

  let results = [...all];

  const q = filters.q?.trim().toLowerCase();
  if (q) {
    results = results.filter((c) =>
      `${c.make} ${c.model} ${c.trim} ${c.bodyType} ${c.fuel} ${c.color} ${c.year}`
        .toLowerCase()
        .includes(q),
    );
  }

  if (filters.make && filters.make !== 'All') {
    const target = filters.make.toLowerCase();
    results = results.filter((c) => c.make.toLowerCase() === target);
  }

  if (filters.bodyType && filters.bodyType !== 'All') {
    const target = filters.bodyType.toLowerCase();
    results = results.filter((c) =>
      target === 'electric'
        ? c.bodyType === 'Electric' || c.fuel === 'Electric'
        : c.bodyType.toLowerCase() === target,
    );
  }

  if (filters.fuel && filters.fuel !== 'All') {
    const target = filters.fuel.toLowerCase();
    results = results.filter((c) => c.fuel.toLowerCase() === target);
  }

  if (filters.transmission && filters.transmission !== 'All') {
    const target = filters.transmission.toLowerCase();
    results = results.filter((c) => c.transmission.toLowerCase() === target);
  }

  if (filters.status && filters.status !== 'All') {
    const target = filters.status.toLowerCase();
    results = results.filter((c) => c.status.toLowerCase() === target);
  }

  if (typeof filters.minYear === 'number' && !Number.isNaN(filters.minYear)) {
    results = results.filter((c) => c.year >= filters.minYear!);
  }
  if (typeof filters.maxYear === 'number' && !Number.isNaN(filters.maxYear)) {
    results = results.filter((c) => c.year <= filters.maxYear!);
  }
  if (typeof filters.minPrice === 'number' && !Number.isNaN(filters.minPrice)) {
    results = results.filter((c) => c.price >= filters.minPrice!);
  }
  if (typeof filters.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
    results = results.filter((c) => c.price <= filters.maxPrice!);
  }

  switch (filters.sort) {
    case 'price_asc':
      results.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      results.sort((a, b) => b.price - a.price);
      break;
    case 'year_desc':
      results.sort((a, b) => b.year - a.year || a.price - b.price);
      break;
    case 'mileage_asc':
      results.sort((a, b) => a.mileage - b.mileage);
      break;
    default:
      results.sort((a, b) => Number(b.featured) - Number(a.featured) || b.year - a.year);
      break;
  }

  const limit = Math.max(1, Math.min(24, filters.limit ?? 6));
  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, filters.page ?? 1));
  const start = (page - 1) * limit;

  return {
    cars: results.slice(start, start + limit),
    total,
    page,
    totalPages,
    facets: {
      makes,
      bodyTypes,
      fuels,
      transmissions,
      statuses,
      priceRange: { min: Math.min(...prices), max: Math.max(...prices) },
      yearRange: { min: Math.min(...years), max: Math.max(...years) },
    },
  };
}

export function getCarDataSource(mode?: string): CarDataSource {
  const activeMode = (mode ?? 'seed').toLowerCase();
  if (activeMode === 'sheets') return new GoogleSheetsCarDataSource();
  if (activeMode === 'mongodb') return new MongoCarDataSource();
  return new SeedCarDataSource();
}
