export type CarCategory = 'Sedan' | 'SUV' | 'Hatchback' | 'Pickup' | 'Hybrid';
export type CarStatus = 'Available' | 'Reserved' | 'Sold';

export interface CarItem {
  id: number;
  carNumber: string;
  brand: string;
  model: string;
  category: CarCategory;
  year: number;
  color: string;
  fuel: string;
  transmission: string;
  mileageKm: number;
  pricePkr: number;
  status: CarStatus;
  description: string;
  image: string;
  mirrorImage?: boolean;
}

export const HERO_SHOWROOM_IMAGE = '/src/assets/images/hero_showroom_1797671842710.jpg';

/**
 * Hardcoded showroom inventory (12 vehicles).
 */
export const CAR_INVENTORY: CarItem[] = [
  {
    id: 1,
    carNumber: 'LEA-1021',
    brand: 'Toyota',
    model: 'Corolla Altis 1.6',
    category: 'Sedan',
    year: 2022,
    color: 'White',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 28000,
    pricePkr: 6350000,
    status: 'Available',
    description: 'Single owner, full service history, original paint.',
    image: '/src/assets/images/car_white_sedan_1797674667625.jpg',
  },
  {
    id: 2,
    carNumber: 'ICT-4410',
    brand: 'Honda',
    model: 'Civic Oriel 1.5 Turbo',
    category: 'Sedan',
    year: 2021,
    color: 'Black',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 41000,
    pricePkr: 6900000,
    status: 'Available',
    description: 'Sunroof, push start, accident free.',
    image: '/src/assets/images/car_electric_sedan_1797671842640.jpg',
  },
  {
    id: 3,
    carNumber: 'RIW-7788',
    brand: 'Suzuki',
    model: 'Alto VXL',
    category: 'Hatchback',
    year: 2023,
    color: 'Silver',
    fuel: 'Petrol',
    transmission: 'Manual',
    mileageKm: 12000,
    pricePkr: 2850000,
    status: 'Sold',
    description: 'Low mileage, ideal city car.',
    image: '/src/assets/images/car_hatchback_sport_1797671844029.jpg',
  },
  {
    id: 4,
    carNumber: 'LEB-3302',
    brand: 'Toyota',
    model: 'Yaris ATIV X 1.5',
    category: 'Sedan',
    year: 2022,
    color: 'Red',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 33000,
    pricePkr: 4650000,
    status: 'Available',
    description: 'Cruise control, keyless entry.',
    image: '/src/assets/images/car_red_sedan_1797674668039.jpg',
  },
  {
    id: 5,
    carNumber: 'ISB-5519',
    brand: 'Hyundai',
    model: 'Tucson AWD',
    category: 'SUV',
    year: 2023,
    color: 'Grey',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 18000,
    pricePkr: 10200000,
    status: 'Reserved',
    description: 'Panoramic roof, leather seats.',
    image: '/src/assets/images/car_suv_obsidian_1797671843023.jpg',
  },
  {
    id: 6,
    carNumber: 'KHI-2284',
    brand: 'KIA',
    model: 'Sportage Alpha',
    category: 'SUV',
    year: 2022,
    color: 'White',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 36000,
    pricePkr: 8100000,
    status: 'Available',
    description: 'Dual-zone climate control, rear camera.',
    image: '/src/assets/images/car_white_suv_1797674667963.jpg',
  },
  {
    id: 7,
    carNumber: 'LEC-9047',
    brand: 'Suzuki',
    model: 'Cultus VXL',
    category: 'Hatchback',
    year: 2021,
    color: 'Blue',
    fuel: 'Petrol',
    transmission: 'Manual',
    mileageKm: 52000,
    pricePkr: 3050000,
    status: 'Available',
    description: 'Well maintained, new tyres.',
    image: '/src/assets/images/car_blue_hatchback_1797674668132.jpg',
  },
  {
    id: 8,
    carNumber: 'RWP-6135',
    brand: 'Toyota',
    model: 'Hilux Revo G',
    category: 'Pickup',
    year: 2020,
    color: 'Black',
    fuel: 'Diesel',
    transmission: 'Manual',
    mileageKm: 78000,
    pricePkr: 9400000,
    status: 'Available',
    description: 'Bumper to bumper original, 4x4.',
    image: '/src/assets/images/car_black_pickup_1797674667717.jpg',
  },
  {
    id: 9,
    carNumber: 'ISD-8821',
    brand: 'Honda',
    model: 'City Aspire 1.5',
    category: 'Sedan',
    year: 2023,
    color: 'Silver',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 15000,
    pricePkr: 5250000,
    status: 'Available',
    description: 'Under warranty, first owner.',
    image: '/src/assets/images/car_grand_tourer_1797671843002.jpg',
  },
  {
    id: 10,
    carNumber: 'LED-1176',
    brand: 'MG',
    model: 'HS Essence',
    category: 'SUV',
    year: 2022,
    color: 'White',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 29000,
    pricePkr: 7800000,
    status: 'Sold',
    description: 'Hybrid, ADAS features.',
    image: '/src/assets/images/car_white_suv_1797674667963.jpg',
    mirrorImage: true,
  },
  {
    id: 11,
    carNumber: 'PSH-3490',
    brand: 'Changan',
    model: 'Alsvin Lumiere',
    category: 'Sedan',
    year: 2023,
    color: 'Grey',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileageKm: 9000,
    pricePkr: 4500000,
    status: 'Available',
    description: 'Sunroof, touchscreen infotainment.',
    image: '/src/assets/images/car_porsche_gt_1797671842538.jpg',
  },
  {
    id: 12,
    carNumber: 'MUX-5602',
    brand: 'Toyota',
    model: 'Prius S Touring',
    category: 'Hybrid',
    year: 2018,
    color: 'Pearl White',
    fuel: 'Hybrid',
    transmission: 'Automatic',
    mileageKm: 64000,
    pricePkr: 5900000,
    status: 'Available',
    description: 'Imported, auction grade 4.5.',
    image: '/src/assets/images/car_pearl_hybrid_1797674668597.jpg',
  },
];

export const FILTER_OPTIONS = [
  'All',
  'Sedan',
  'SUV',
  'Hatchback',
  'Pickup',
  'Hybrid',
  'Available only',
] as const;

export type FilterOption = (typeof FILTER_OPTIONS)[number];

/** Format number as "PKR 6,350,000" */
export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-US')}`;
}

/** Format mileage as "28,000 km" */
export function formatMileage(km: number): string {
  return `${km.toLocaleString('en-US')} km`;
}
