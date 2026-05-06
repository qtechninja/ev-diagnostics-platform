import { Car } from 'lucide-react';

export default function VehicleSelector({ vehicles, selectedId, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      {vehicles.map(v => (
        <button
          key={v.id}
          onClick={() => onSelect(v.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150 ${
            selectedId === v.id
              ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
              : 'bg-white border-gray-200 text-gray-700 hover:border-primary-400 hover:bg-primary-50'
          }`}
        >
          <Car className="w-4 h-4" />
          {v.year} {v.make} {v.model}
        </button>
      ))}
    </div>
  );
}
