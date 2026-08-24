'use client';

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';

const data = [
  { name: 'Asphalt', value: 35, color: '#4a4a4a' },
  { name: 'Concrete', value: 25, color: '#9ca3af' },
  { name: 'Building', value: 20, color: '#d1d5db' },
  { name: 'Greenery', value: 15, color: '#6CB83A' },
  { name: 'Water', value: 5, color: '#60a5fa' },
];

export const LandCoverChart: React.FC = () => {
  return (
    <Card title="Land Cover Distribution">
      <div className="h-72 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${value}%`} />
            <Legend layout="vertical" verticalAlign="middle" align="right" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
