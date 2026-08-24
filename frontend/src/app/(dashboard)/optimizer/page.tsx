'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SimulationPanel } from '@/components/simulation/SimulationPanel';
import { SimulationResponse, GeoJSONFeatureCollection } from '@/lib/types';
import { TreePine, Sparkles, ShieldCheck, Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';

const MapCanvas = dynamic(
  () => import('@/components/map/MapCanvas').then((mod) => mod.MapCanvas),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-white/70 text-sm gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-leaf" />
        <span>Loading Intervention Spatial Canvas...</span>
      </div>
    )
  }
);

export default function OptimizerPage() {
  const searchParams = useSearchParams();
  const jobId = searchParams.get('jobId') || 'manhattan-project';
  const [treeLocations, setTreeLocations] = useState<GeoJSONFeatureCollection | null>(null);

  const handleSimulationComplete = (data: SimulationResponse) => {
    if (data.optimized_plant_locations) {
      setTreeLocations(data.optimized_plant_locations as GeoJSONFeatureCollection);
    }
  };

  return (
    <div className="flex w-full h-[calc(100vh-64px)] overflow-hidden">
      {/* Left Map Area */}
      <div className="w-[65%] h-full relative">
        <MapCanvas 
          center={[-74.0100, 40.7115]} // Lower Manhattan, New York
          zoom={14.8}
          treeLocations={treeLocations}
          showHeatmap={false}
          showSatellite={false}
          showShading={false}
        />
        
        {/* Overlay Legend */}
        <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-md p-3.5 rounded-xl shadow-xl border border-gray-200 flex flex-col gap-2 z-10">
          <h4 className="text-[11px] font-black text-forest uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-leaf" /> FortyGuard &amp; AI Intervention Layer
          </h4>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate">
            <div className="w-3.5 h-3.5 rounded-full bg-green-600 border-2 border-white shadow-sm"></div>
            <span>Optimized Tree Location (MCDA Ranked)</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate">
            <div className="w-4 h-1.5 bg-blue-500 rounded-full opacity-75"></div>
            <span>Microclimate Cooling Bubble (ΔT &gt; -2°C)</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Exclusions: Building Footprints &amp; Transit Protected</span>
          </div>
        </div>
      </div>

      {/* Right Simulation Panel */}
      <div className="w-[35%] h-full">
        <SimulationPanel 
          jobId={jobId}
          onSimulationComplete={handleSimulationComplete} 
        />
      </div>
    </div>
  );
}
