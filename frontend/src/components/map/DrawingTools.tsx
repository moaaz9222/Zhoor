import React from 'react';
import { Card } from '@/components/ui/Card';
import { Square, Hexagon, Trash2 } from 'lucide-react';

interface DrawingToolsProps {
  onDrawPolygon: () => void;
  onDrawRectangle: () => void;
  onDelete: () => void;
}

export const DrawingTools: React.FC<DrawingToolsProps> = ({ onDrawPolygon, onDrawRectangle, onDelete }) => {
  return (
    <Card className="absolute top-4 left-4 z-10 w-auto shadow-lg bg-white p-1">
      <div className="flex flex-col gap-1">
        <button 
          onClick={onDrawPolygon}
          className="p-2 hover:bg-mint rounded text-slate hover:text-forest transition-colors"
          title="Draw Polygon"
        >
          <Hexagon className="w-5 h-5" />
        </button>
        <button 
          onClick={onDrawRectangle}
          className="p-2 hover:bg-mint rounded text-slate hover:text-forest transition-colors"
          title="Draw Rectangle (Not implemented directly in mapbox-draw default)"
        >
          <Square className="w-5 h-5" />
        </button>
        <div className="w-full h-px bg-gray-200 my-1" />
        <button 
          onClick={onDelete}
          className="p-2 hover:bg-red-50 rounded text-red-500 transition-colors"
          title="Delete Selection"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </Card>
  );
};
