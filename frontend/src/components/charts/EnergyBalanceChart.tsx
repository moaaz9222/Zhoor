'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';

const data = [
  { metric: 'Sensible Heat', before: 350, after: 210 },
  { metric: 'Latent Heat', before: 50, after: 180 },
  { metric: 'Ground Heat', before: 120, after: 80 },
];

export const EnergyBalanceChart: React.FC = () => {
  return (
    <Card title="Surface Energy Balance (W/m²)">
      <div className="h-72 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="metric" axisLine={false} tickLine={false} />
            <YAxis axisLine={false} tickLine={false} />
            <Tooltip 
              cursor={{ fill: '#f3f4f6' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend iconType="circle" />
            <Bar dataKey="before" name="Before Greening" fill="#144D35" radius={[4, 4, 0, 0]} />
            <Bar dataKey="after" name="After Greening" fill="#6CB83A" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
