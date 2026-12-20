import { useState } from 'react';
import {
  Calendar,
  CarFront,
  Fuel,
  Gauge,
  MessageCircle,
  Palette,
  Settings2,
} from 'lucide-react';
import { formatMileage, formatPkr, type CarItem } from '../data/cars';

interface CarCardProps {
  car: CarItem;
  onAskAboutCar: (car: CarItem) => void;
}

export function CarCard({ car, onAskAboutCar }: CarCardProps) {
  const [imageError, setImageError] = useState(false);

  const isAvailable = car.status === 'Available';
  const isReserved = car.status === 'Reserved';

  const statusClasses = isAvailable
    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
    : isReserved
    ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
    : 'bg-rose-500/15 text-rose-300 border-rose-500/35';

  return (
    <article
      className={`group rounded-2xl border bg-[#0E1525] overflow-hidden flex flex-col transition-all duration-200 ${
        isAvailable
          ? 'border-white/10 hover:border-[#D4AF37]/50 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]'
          : 'border-white/[0.06] opacity-70'
      }`}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#090E1A]">
        {imageError ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0E1525] to-[#1A243B] text-slate-400">
            <CarFront className="w-10 h-10 text-[#D4AF37]/70" />
            <span className="text-xs font-medium">
              {car.brand} {car.model}
            </span>
          </div>
        ) : (
          <img
            src={car.image}
            alt={`${car.year} ${car.brand} ${car.model} in ${car.color}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover transition-transform duration-300 ${
              isAvailable ? 'group-hover:scale-105' : 'grayscale-[25%]'
            } ${car.mirrorImage ? '-scale-x-100' : ''}`}
          />
        )}

        {/* Top-left Category badge & Top-right Status badge */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#070B14]/80 backdrop-blur-sm text-[#E5C158] border border-[#D4AF37]/30 whitespace-nowrap">
            {car.category}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-sm whitespace-nowrap ${statusClasses}`}
          >
            {car.status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-medium tracking-wide text-[#D4AF37] tabular-nums">
              {car.carNumber}
            </div>
            <h3 className="text-lg font-semibold text-white leading-snug mt-0.5 truncate">
              {car.brand} {car.model}
            </h3>
          </div>
        </div>

        <div className="mt-2 text-xl font-bold text-[#E5C158] tabular-nums">
          {formatPkr(car.pricePkr)}
        </div>

        <p className="mt-2 text-[13px] text-slate-300/90 leading-relaxed">
          {car.description}
        </p>

        {/* Specs grid */}
        <div className="mt-4 pt-4 border-t border-white/[0.08] grid grid-cols-2 gap-y-2.5 gap-x-3 text-xs text-slate-300">
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="tabular-nums truncate">{car.year}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Palette className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="truncate">{car.color}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Fuel className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="truncate">{car.fuel}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Settings2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="truncate">{car.transmission}</span>
          </div>
          <div className="col-span-2 flex items-center gap-1.5 min-w-0">
            <Gauge className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="tabular-nums truncate">{formatMileage(car.mileageKm)}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-5 pt-1">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => onAskAboutCar(car)}
            className={`w-full h-10 px-4 rounded-xl text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              isAvailable
                ? 'bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14]'
                : 'bg-white/[0.06] text-slate-400 border border-white/[0.08]'
            }`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>
              {isAvailable
                ? 'Ask about this car'
                : isReserved
                ? 'Currently Reserved'
                : 'Sold Out'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
