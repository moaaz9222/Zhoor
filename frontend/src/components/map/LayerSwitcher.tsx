import React from 'react';
import { Card } from '@/components/ui/Card';

interface LayerSwitcherProps {
  layers: { id: string; label: string; active: boolean }[];
  onToggle: (id: string) => void;
}

export const LayerSwitcher: React.FC<LayerSwitcherProps> = ({ layers, onToggle }) => {
  return (
    <Card className="absolute top-4 left-4 z-10 w-48 shadow-lg bg-white/95 backdrop-blur">
      <h4 className="text-sm font-semibold text-slate mb-3 border-b pb-2">Map Layers</h4>
      <div className="space-y-2">
        {layers.map((layer) => (
          <label key={layer.id} className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={layer.active}
              onChange={() => onToggle(layer.id)}
              className="rounded text-leaf focus:ring-leaf accent-leaf w-4 h-4"
            />
            <span className="text-sm text-gray-700">{layer.label}</span>
          </label>
        ))}
      </div>
    </Card>
  );
};
