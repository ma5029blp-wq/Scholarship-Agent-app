export type FuelType = 'Petrol' | 'Hybrid' | 'Electric' | 'Diesel';
export type TransmissionType = 'Automatic' | 'Dual-Clutch' | 'Manual' | 'Single-Speed EV';
export type BodyType = 'SUV' | 'Sedan' | 'Hatchback' | 'Electric' | 'Coupe';
export type CarStatus = 'Available' | 'Reserved' | 'New Arrival';

export interface CarImage {
  url: string;
  alt: string;
  label: string;
  /** Subtle CSS filter/crop variation for secondary studio gallery views */
  objectPosition?: string;
  scale?: string;
}

export interface CarSpecs {
  engine: string;
  horsepower: string;
  torque: string;
  zeroToSixty: string;
  topSpeed: string;
  drivetrain: string;
  seating: string;
  cargo: string;
  efficiency: string;
  warranty: string;
}

export interface Car {
  id: string;
  slug: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  price: number;
  mileage: number;
  fuel: FuelType;
  transmission: TransmissionType;
  bodyType: BodyType;
  color: string;
  interior: string;
  vin: string;
  status: CarStatus;
  featured: boolean;
  summary: string;
  description: string;
  images: CarImage[];
  features: string[];
  specs: CarSpecs;
}

export interface CarFilters {
  q?: string;
  make?: string;
  bodyType?: string;
  fuel?: string;
  transmission?: string;
  status?: string;
  minYear?: number;
  maxYear?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'year_desc' | 'mileage_asc';
  page?: number;
  limit?: number;
}

export interface CarQueryResult {
  cars: Car[];
  total: number;
  page: number;
  totalPages: number;
  facets: {
    makes: string[];
    bodyTypes: BodyType[];
    fuels: FuelType[];
    transmissions: TransmissionType[];
    statuses: CarStatus[];
    priceRange: { min: number; max: number };
    yearRange: { min: number; max: number };
  };
}

export interface TestDriveLead {
  id: string;
  carId: string;
  carLabel: string;
  preferredDate: string;
  preferredTime: string;
  name: string;
  phone: string;
  email: string;
  notes?: string;
  createdAt: string;
}

export interface ContactLead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  source: 'contact' | 'finance' | 'car_inquiry' | 'assistant';
  carId?: string;
  createdAt: string;
}
