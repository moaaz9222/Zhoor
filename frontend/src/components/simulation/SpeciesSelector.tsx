import React from 'react';

interface SpeciesSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export const US_SPECIES_LIST = [
  { id: 'oak_quercus', name: 'Northern Red Oak (Quercus)', etf: '0.75 (High)', cost: 220, canopy: '45m²' },
  { id: 'elm_ulmus', name: 'American Elm (Ulmus)', etf: '0.78 (Max)', cost: 250, canopy: '55m²' },
  { id: 'maple_acer', name: 'Sugar Maple (Acer)', etf: '0.72 (High)', cost: 195, canopy: '40m²' },
  { id: 'sycamore', name: 'American Sycamore (Platanus)', etf: '0.80 (Max)', cost: 280, canopy: '60m²' },
  { id: 'honey_locust', name: 'Honey Locust (Gleditsia)', etf: '0.65 (Med)', cost: 160, canopy: '30m²' },
  { id: 'pine_pinus', name: 'Eastern White Pine (Pinus)', etf: '0.50 (Med)', cost: 140, canopy: '25m²' },
];

export const SpeciesSelector: React.FC<SpeciesSelectorProps> = ({ value, onChange }) => {
  return (
    <div>
      <label className="block text-sm font-black text-slate mb-2">Urban Tree Canopy Species (US Catalog)</label>
      <div className="grid grid-cols-2 gap-2">
        {US_SPECIES_LIST.map((sp) => (
          <div
            key={sp.id}
            onClick={() => onChange(sp.id)}
            className={`cursor-pointer p-2.5 rounded-xl border text-xs transition-all ${
              value === sp.id
                ? 'border-forest bg-forest/10 ring-2 ring-forest shadow-sm'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <div className="font-bold text-forest mb-0.5 text-xs truncate">{sp.name}</div>
            <div className="flex justify-between text-[11px] text-gray-500 font-medium">
              <span>ETF: {sp.etf.split(' ')[0]}</span>
              <span className="font-bold text-slate">${sp.cost}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
