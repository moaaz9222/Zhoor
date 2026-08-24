import React from 'react';
import { Card } from './Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ label, value, unit, trend, trendValue, className = '' }) => {
  return (
    <Card className={`p-4 ${className}`}>
      <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-forest">{value}</span>
        {unit && <span className="text-sm font-medium text-gray-600">{unit}</span>}
      </div>
      {trend && trendValue && (
        <div className={`flex items-center mt-2 text-sm ${trend === 'up' ? 'text-leaf' : trend === 'down' ? 'text-red-500' : 'text-gray-500'}`}>
          {trend === 'up' && <TrendingUp className="w-4 h-4 mr-1" />}
          {trend === 'down' && <TrendingDown className="w-4 h-4 mr-1" />}
          <span>{trendValue}</span>
        </div>
      )}
    </Card>
  );
};
