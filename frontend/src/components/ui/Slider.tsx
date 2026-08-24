import React from 'react';

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  unit?: string;
  value: number;
  onChange: (val: number) => void;
}

export const Slider: React.FC<SliderProps> = ({ label, unit, value, min = 0, max = 100, onChange, className = '', ...props }) => {
  const percentage = ((value - Number(min)) / (Number(max) - Number(min))) * 100;
  
  return (
    <div className={`w-full ${className}`}>
      {(label || unit) && (
        <div className="flex justify-between items-center mb-2">
          {label && <label className="text-sm font-medium text-slate">{label}</label>}
          {unit && <span className="text-sm text-forest font-semibold">{value.toLocaleString()} {unit}</span>}
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-leaf accent-leaf"
        style={{
          background: `linear-gradient(to right, #6CB83A 0%, #6CB83A ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`
        }}
        {...props}
      />
    </div>
  );
};
