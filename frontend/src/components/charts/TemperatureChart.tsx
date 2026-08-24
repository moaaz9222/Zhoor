'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, ComposedChart } from 'recharts';
import { Card } from '@/components/ui/Card';

const data = [
  { time: '06:00', before: 28, after: 28, baseline: 26 },
  { time: '09:00', before: 34, after: 32, baseline: 30 },
  { time: '12:00', before: 41, after: 38, baseline: 35 },
  { time: '15:00', before: 45, after: 41, baseline: 38 },
  { time: '18:00', before: 39, after: 36, baseline: 33 },
  { time: '21:00', before: 33, after: 31, baseline: 29 },
];

export const TemperatureChart: React.FC = () => {
  return (
    <Card title="Temperature Profile (Before vs. After)">
      <div className="h-72 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} unit="°C" domain={['dataMin - 2', 'dataMax + 2']} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
            <Area type="monotone" dataKey="after" fill="#EAF5E4" stroke="none" fillOpacity={0.5} name="Cooling Impact Area" />
            <Line type="monotone" dataKey="before" stroke="#144D35" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Before Greening" />
            <Line type="monotone" dataKey="after" stroke="#6CB83A" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="After Greening" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
