'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayerSwitcher } from '@/components/map/LayerSwitcher';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { startAnalysis, getAnalysisStatus, getFortyGuardTelemetry } from '@/lib/api';
import { Loader2, Sparkles, MapPin, Building2, Flame, Layers, Search, Compass, PencilRuler } from 'lucide-react';
import dynamic from 'next/dynamic';

const MapCanvas = dynamic(
  () => import('@/components/map/MapCanvas').then((mod) => mod.MapCanvas),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-white/70 text-sm gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-leaf" />
        <span>Loading FortyGuard Geospatial Canvas...</span>
      </div>
    )
  }
);

const PieChart = dynamic(() => import('recharts').then(mod => mod.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(mod => mod.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(mod => mod.Cell), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });

const US_PRESET_CITIES = [
  { name: 'New York (Manhattan)', center: [-74.0100, 40.7115] as [number, number] },
  { name: 'Phoenix (Downtown, AZ)', center: [-112.0740, 33.4484] as [number, number] },
  { name: 'Los Angeles (Downtown, CA)', center: [-118.2437, 34.0522] as [number, number] },
  { name: 'Chicago (The Loop, IL)', center: [-87.6298, 41.8781] as [number, number] },
  { name: 'Miami (Brickell, FL)', center: [-80.1918, 25.7617] as [number, number] },
];

function makeBboxPolygon(center: [number, number], widthDeg = 0.015, heightDeg = 0.012) {
  const [lng, lat] = center;
  const halfW = widthDeg / 2;
  const halfH = heightDeg / 2;
  return {
    type: "Polygon",
    coordinates: [[
      [round(lng - halfW), round(lat - halfH)],
      [round(lng + halfW), round(lat - halfH)],
      [round(lng + halfW), round(lat + halfH)],
      [round(lng - halfW), round(lat + halfH)],
      [round(lng - halfW), round(lat - halfH)]
    ]]
  };
}

function round(num: number) {
  return Math.round(num * 100000) / 100000;
}

export default function MapStudioPage() {
  const router = useRouter();
  const [layers, setLayers] = useState([
    { id: 'heatmap', label: 'FortyGuard LST Heatmap Grid', active: true },
    { id: 'satellite', label: 'Satellite Surface Segmentation', active: true },
    { id: 'shading', label: 'Street-Level Shadow Analysis', active: true },
  ]);

  const [currentLocationName, setCurrentLocationName] = useState('Lower Manhattan, New York, NY');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [currentCenter, setCurrentCenter] = useState<[number, number]>([-74.0100, 40.7115]);
  const [currentPolygon, setCurrentPolygon] = useState<any>(makeBboxPolygon([-74.0100, 40.7115]));
  
  // Dynamic FortyGuard layers
  const [thermalGridData, setThermalGridData] = useState<any>(null);
  const [satelliteData, setSatelliteData] = useState<any>(null);
  const [shadowData, setShadowData] = useState<any>(null);
  const [liveStats, setLiveStats] = useState<any>(null);
  const [activityId, setActivityId] = useState<string>('fg-session-live');

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState('Connecting to FortyGuard...');

  // Fetch telemetry whenever polygon or location changes
  const fetchDynamicTelemetry = async (polygon: any, name: string) => {
    try {
      const res = await getFortyGuardTelemetry(name, polygon);
      if (res.status === 'success') {
        if (res.thermal_grid) setThermalGridData(res.thermal_grid);
        if (res.satellite_features) setSatelliteData(res.satellite_features);
        if (res.shadow_features) setShadowData(res.shadow_features);
        if (res.stats) setLiveStats(res.stats);
        if (res.activity_id) setActivityId(res.activity_id);
      }
    } catch (err) {
      console.error('Dynamic telemetry error', err);
    }
  };

  useEffect(() => {
    fetchDynamicTelemetry(currentPolygon, currentLocationName);
  }, [currentPolygon, currentLocationName]);

  const handleToggleLayer = (id: string) => {
    setLayers(layers.map(l => l.id === id ? { ...l, active: !l.active } : l));
  };

  const showHeatmap = layers.find(l => l.id === 'heatmap')?.active ?? true;
  const showSatellite = layers.find(l => l.id === 'satellite')?.active ?? true;
  const showShading = layers.find(l => l.id === 'shading')?.active ?? false;

  // Search any US address/city dynamically
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery + ', USA')}&format=json&limit=1`;
      const res = await fetch(url);
      const data = await res.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        const newCenter: [number, number] = [lng, lat];
        const newPoly = makeBboxPolygon(newCenter);
        const displayName = data[0].display_name.split(',').slice(0, 3).join(',');

        setCurrentCenter(newCenter);
        setCurrentPolygon(newPoly);
        setCurrentLocationName(displayName);
      } else {
        alert("Location not found in the US. Please try another city or address.");
      }
    } catch (err) {
      console.error("Geocoding failed", err);
    } finally {
      setIsSearching(false);
    }
  };

  // Switch to preset city
  const selectPresetCity = (city: typeof US_PRESET_CITIES[0]) => {
    const newPoly = makeBboxPolygon(city.center);
    setCurrentCenter(city.center);
    setCurrentPolygon(newPoly);
    setCurrentLocationName(city.name);
  };

  // User drawn custom polygon on map
  const handleCustomPolygonDrawn = (geometry: any) => {
    setCurrentPolygon(geometry);
    // Reverse geocode center
    const coords = geometry.coordinates[0];
    const avgLng = coords.reduce((sum: number, c: number[]) => sum + c[0], 0) / coords.length;
    const avgLat = coords.reduce((sum: number, c: number[]) => sum + c[1], 0) / coords.length;
    setCurrentCenter([avgLng, avgLat]);
    setCurrentLocationName(`Custom AOI (${avgLat.toFixed(3)}°N, ${Math.abs(avgLng).toFixed(3)}°W)`);
  };

  const generatePlan = async () => {
    setIsGenerating(true);
    setProgress(20);
    setCurrentStage('Submitting Custom AOI to FortyGuard Heatmap Engine...');
    
    try {
      const response = await startAnalysis({
        project_name: `${currentLocationName} Cooling Plan`,
        polygon_aoi: currentPolygon,
        target_date: "2024-07-15T14:00:00Z",
        granularity: 100
      });
      
      const jobId = response.job_id;
      
      const interval = setInterval(async () => {
        try {
          const status = await getAnalysisStatus(jobId);
          setProgress(status.progress_percentage);
          setCurrentStage(status.stage.replace(/_/g, ' '));
          
          if (status.stage === 'COMPLETED' || status.progress_percentage >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              router.push(`/optimizer?jobId=${jobId}`);
            }, 600);
          } else if (status.stage === 'FAILED') {
            clearInterval(interval);
            setIsGenerating(false);
            alert("Analysis failed.");
          }
        } catch (err) {
          // keep polling
        }
      }, 1000);
      
    } catch (err: any) {
      setIsGenerating(false);
      alert(err.response?.data?.detail || "Failed to start analysis");
    }
  };

  const landCoverData = [
    { name: 'Asphalt & Roads', value: 44, color: '#374151' },
    { name: 'Concrete & Pavements', value: 27, color: '#9CA3AF' },
    { name: 'Building Footprints', value: 21, color: '#4B5563' },
    { name: 'Existing Canopy', value: 6, color: '#16A34A' },
    { name: 'Water / Permeable', value: 2, color: '#38BDF8' },
  ];

  return (
    <div className="flex w-full h-[calc(100vh-64px)] overflow-hidden relative">
      {/* Map Area */}
      <div className="w-[70%] h-full relative bg-slate-900">
        <LayerSwitcher layers={layers} onToggle={handleToggleLayer} />
        
        {/* Dynamic US Search Bar & Presets Toolbar */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 max-w-[650px]">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 bg-white/95 backdrop-blur-md p-1.5 rounded-xl shadow-xl border border-gray-200">
            <div className="flex items-center gap-2 px-2 flex-1">
              <Search className="w-4 h-4 text-forest" />
              <input
                type="text"
                placeholder="Search any US city, neighborhood, or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs font-semibold bg-transparent outline-none text-slate placeholder-gray-400"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="px-3 py-1.5 bg-forest text-white text-xs font-bold rounded-lg hover:bg-forest/90 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Compass className="w-3.5 h-3.5" />}
              Locate &amp; Analyze
            </button>
          </form>

          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {US_PRESET_CITIES.map((city) => (
              <button
                key={city.name}
                onClick={() => selectPresetCity(city)}
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg shadow-md border transition-all cursor-pointer ${
                  currentLocationName.includes(city.name.split(' (')[0])
                    ? 'bg-forest text-white border-forest ring-2 ring-forest/30 scale-105'
                    : 'bg-white/90 text-slate border-gray-200 hover:bg-white hover:border-forest'
                }`}
              >
                <Building2 className="w-3 h-3" />
                {city.name.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Live Draw Instructions Tag */}
        <div className="absolute top-24 left-4 z-20 bg-forest/90 text-white px-3 py-1.5 rounded-lg shadow-lg text-[11px] font-black flex items-center gap-2 border border-leaf/40 backdrop-blur-sm">
          <PencilRuler className="w-3.5 h-3.5 text-leaf" />
          <span>Draw custom AOI with the polygon tool in the top right</span>
        </div>

        {/* FortyGuard Heatmap Legend Overlay */}
        <div className="absolute bottom-6 left-6 z-20 bg-white/95 backdrop-blur-md p-3.5 rounded-xl shadow-xl border border-gray-200 flex flex-col gap-2">
          <span className="text-[11px] font-black text-forest uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-leaf" /> FortyGuard Dynamic Mesh (144 Micro-Cells)
          </span>
          <div className="flex items-center gap-3 text-xs font-bold text-slate">
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-red-600"></div> &gt;49°C Extreme</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-orange-500"></div> 45-49°C High</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-yellow-500"></div> 40-45°C Med</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded bg-green-500"></div> &lt;40°C Shaded</div>
          </div>
          <span className="text-[10px] text-gray-500 font-medium">💡 Click any cell to inspect local LST and plantability</span>
        </div>

        {/* 100% Dynamic Reactive Map Canvas */}
        <MapCanvas 
          center={currentCenter}
          zoom={14.5}
          polygon={currentPolygon}
          thermalGrid={thermalGridData}
          satelliteFeatures={satelliteData}
          shadowFeatures={shadowData}
          showHeatmap={showHeatmap}
          showSatellite={showSatellite}
          showShading={showShading}
          onPolygonDrawn={handleCustomPolygonDrawn}
        />
        
        {/* Progress Overlay */}
        {isGenerating && (
          <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center">
            <Card className="w-[440px] p-8 text-center bg-white shadow-2xl rounded-2xl border-0">
              <div className="w-16 h-16 bg-mint rounded-full flex items-center justify-center mx-auto mb-4">
                <Loader2 className="w-8 h-8 text-forest animate-spin" />
              </div>
              <h3 className="text-xl font-black text-forest mb-1">FortyGuard &amp; AI Diagnostics</h3>
              <p className="text-gray-500 mb-6 text-xs font-medium uppercase tracking-wider">{currentStage}</p>
              
              <div className="w-full bg-gray-100 rounded-full h-3 mb-3 overflow-hidden">
                <div 
                  className="bg-leaf h-3 rounded-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-xs font-bold text-slate/70">
                <span>Custom Target Zone: {currentLocationName}</span>
                <span className="text-forest">{progress}% Complete</span>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Analytics Panel */}
      <div className="w-[30%] h-full bg-mint overflow-y-auto border-l border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-forest" />
            <span className="text-xs font-black uppercase tracking-wider text-forest">Target Study Region</span>
          </div>
          <Input value={currentLocationName} readOnly className="text-xs font-bold bg-gray-50 text-slate" />
        </div>
        
        <div className="p-4 space-y-4 flex-1">
          <Card title="FortyGuard Microclimate Telemetry">
            <div className="flex justify-around items-center py-2">
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1 flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3 text-red-500" /> Peak LST
                </p>
                <p className="text-2xl font-black text-red-600">
                  {liveStats?.peak_surface_temp || "51.8°C"}
                </p>
              </div>
              <div className="w-px h-12 bg-gray-200"></div>
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Mean LST</p>
                <p className="text-2xl font-black text-amber-500">
                  {liveStats?.average_surface_temp || "47.2°C"}
                </p>
              </div>
              <div className="w-px h-12 bg-gray-200"></div>
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Ambient Air</p>
                <p className="text-2xl font-black text-emerald-600">
                  {liveStats?.ambient_air_temp || "33.5°C"}
                </p>
              </div>
            </div>
          </Card>

          <Card title="Surface Material Classification">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={landCoverData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {landCoverData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-2 text-xs">
              {landCoverData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate/80 font-medium">{item.name} ({item.value}%)</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="High Pedestrian Thermal Exposure">
            <div className="space-y-2.5">
              {[
                { name: 'Major Commercial Arterial Intersection', temp: liveStats?.peak_surface_temp || '52.4°C', priority: 'Critical' },
                { name: 'Transit Corridors & Crossings', temp: liveStats?.average_surface_temp || '48.1°C', priority: 'High' },
                { name: 'Public Walkways & Pedestrian Edge', temp: liveStats?.minimum_surface_temp || '41.5°C', priority: 'Moderate' }
              ].map((spot, i) => (
                <div key={i} className="flex justify-between items-center p-2.5 rounded-xl bg-gray-50 border border-gray-100 hover:border-gray-200 transition-all">
                  <div>
                    <p className="text-xs font-bold text-slate">{spot.name}</p>
                    <p className="text-[11px] text-red-500 font-black">LST: {spot.temp}</p>
                  </div>
                  <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                    spot.priority === 'Critical' ? 'bg-red-100 text-red-700' : 
                    spot.priority === 'High' ? 'bg-orange-100 text-orange-700' : 
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {spot.priority}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="p-4 bg-white border-t border-gray-200">
          <Button 
            className="w-full h-12 text-base font-black shadow-lg" 
            onClick={generatePlan}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Analyzing AOI with FortyGuard &amp; AI...
              </span>
            ) : (
              'Run FortyGuard Diagnostic &amp; AI Greening →'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
