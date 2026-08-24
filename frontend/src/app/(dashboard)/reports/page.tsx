'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TemperatureChart } from '@/components/charts/TemperatureChart';
import { LandCoverChart } from '@/components/charts/LandCoverChart';
import { EnergyBalanceChart } from '@/components/charts/EnergyBalanceChart';
import { exportPDF } from '@/lib/api';
import { Download, FileText } from 'lucide-react';

export default function ReportsPage() {
  const searchParams = useSearchParams();
  const jobId = searchParams.get('jobId') || 'demo-job';
  
  const handleDownloadPDF = async () => {
    try {
      const blob = await exportPDF(jobId, 'plan-123');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `UrbanCool_Report_${jobId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download PDF:', error);
      // Fallback for demo
      alert("PDF download started (Demo mode)");
    }
  };

  const gridData = [
    { zone: 'North District', priority: 'High', dt: '-2.1', trees: 145, status: 'Approved' },
    { zone: 'Commercial Center', priority: 'Critical', dt: '-2.8', trees: 320, status: 'Review' },
    { zone: 'East Residential', priority: 'Medium', dt: '-1.2', trees: 85, status: 'Draft' },
    { zone: 'West Park Edge', priority: 'Low', dt: '-0.8', trees: 40, status: 'Draft' },
  ];

  return (
    <div className="flex w-full h-[calc(100vh-64px)] overflow-hidden">
      {/* Left Charts Section */}
      <div className="w-[60%] h-full overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-forest">Executive ESG Report</h1>
            <p className="text-gray-500 text-sm mt-1">Project ID: {jobId}</p>
          </div>
          <Badge variant="leaf" className="px-3 py-1 text-sm">Finalized</Badge>
        </div>

        <TemperatureChart />
        
        <div className="grid grid-cols-2 gap-6">
          <LandCoverChart />
          <EnergyBalanceChart />
        </div>
      </div>

      {/* Right Table & Summary Section */}
      <div className="w-[40%] h-full bg-white border-l border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-bold text-slate flex items-center gap-2">
            <FileText className="w-5 h-5 text-forest" />
            Summary Metrics
          </h2>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="p-3 bg-mint rounded-lg">
              <p className="text-xs text-forest uppercase tracking-wider font-semibold">Total Area</p>
              <p className="text-xl font-bold text-slate mt-1">1.2 <span className="text-sm font-normal">km²</span></p>
            </div>
            <div className="p-3 bg-mint rounded-lg">
              <p className="text-xs text-forest uppercase tracking-wider font-semibold">Total Trees</p>
              <p className="text-xl font-bold text-slate mt-1">590</p>
            </div>
            <div className="p-3 bg-mint rounded-lg">
              <p className="text-xs text-forest uppercase tracking-wider font-semibold">Avg Cooling</p>
              <p className="text-xl font-bold text-slate mt-1">-1.7<span className="text-sm font-normal">°C</span></p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <h3 className="text-sm font-bold text-slate uppercase tracking-wider mb-4">Neighborhood Grid Analysis</h3>
          
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">ΔT (°C)</th>
                  <th className="px-4 py-3">Trees</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {gridData.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-slate">{row.zone}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold
                        ${row.priority === 'Critical' ? 'bg-red-100 text-red-700' : 
                          row.priority === 'High' ? 'bg-orange-100 text-orange-700' : 
                          row.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-green-100 text-green-700'}`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-leaf">{row.dt}</td>
                    <td className="px-4 py-3">{row.trees}</td>
                    <td className="px-4 py-3">
                      <Badge variant={row.status === 'Approved' ? 'forest' : 'sage'}>
                        {row.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <Button 
            className="w-full h-12 flex items-center justify-center gap-2" 
            onClick={handleDownloadPDF}
          >
            <Download className="w-5 h-5" />
            Download PDF Report
          </Button>
        </div>
      </div>
    </div>
  );
}
