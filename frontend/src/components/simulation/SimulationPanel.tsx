'use client';

import React, { useState, useEffect } from 'react';
import { Slider } from '@/components/ui/Slider';
import { MetricCard } from '@/components/ui/MetricCard';
import { SpeciesSelector } from './SpeciesSelector';
import { Button } from '@/components/ui/Button';
import { simulate, getAIInsights } from '@/lib/api';
import { CoolingMetrics, SimulationResponse } from '@/lib/types';
import { Loader2, CheckCircle2, Sparkles, Bot, Award, Trees } from 'lucide-react';

interface SimulationPanelProps {
  jobId: string;
  onSimulationComplete: (data: SimulationResponse) => void;
}

export const SimulationPanel: React.FC<SimulationPanelProps> = ({ jobId, onSimulationComplete }) => {
  const [treeCount, setTreeCount] = useState(180);
  const [budget, setBudget] = useState(39600);
  const [species, setSpecies] = useState('oak_quercus');
  const [isSimulating, setIsSimulating] = useState(false);
  const [metrics, setMetrics] = useState<CoolingMetrics | null>(null);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Debounce simulation calls
  useEffect(() => {
    const timer = setTimeout(async () => {
      setIsSimulating(true);
      try {
        const result = await simulate({
          job_id: jobId || 'manhattan-project',
          tree_count: treeCount,
          species_id: species,
          budget_usd: budget
        });
        setMetrics(result.cooling_metrics);
        onSimulationComplete(result);
        setIsSaved(false);

        // Fetch Gemini AI Climate Insights
        try {
          const aiRes = await getAIInsights({
            project_name: "Lower Manhattan District Cooling",
            location: "Lower Manhattan, New York, USA",
            tree_count: treeCount,
            species_id: species,
            budget_usd: budget,
            cooling_delta_celsius: result.cooling_metrics.average_temperature_reduction_celsius,
            comfort_improvement_pct: result.cooling_metrics.thermal_comfort_improvement_pct,
            energy_savings_usd: result.cooling_metrics.estimated_annual_energy_savings_usd
          });
          setAiInsights(aiRes);
        } catch (e) {
          // Keep silent if AI call is slow
        }
      } catch (error) {
        console.error('Simulation failed', error);
      } finally {
        setIsSimulating(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [treeCount, budget, species, jobId]);

  const handleSave = () => {
    setIsSaved(true);
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-gray-200">
      <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
        <div>
          <h2 className="text-lg font-black text-forest flex items-center gap-2">
            <Trees className="w-5 h-5 text-leaf" /> Physics &amp; AI Simulator
          </h2>
          <p className="text-xs text-gray-500">Lower Manhattan, NY Diagnostic Zone</p>
        </div>
        {isSimulating && <Loader2 className="w-5 h-5 text-forest animate-spin" />}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        <div className="space-y-5 bg-gray-50/70 p-4 rounded-2xl border border-gray-100">
          <Slider
            label="Planted Tree Density"
            unit="trees"
            min={10}
            max={500}
            value={treeCount}
            onChange={setTreeCount}
          />
          
          <Slider
            label="Capital Budget Constraint"
            unit="USD"
            min={2000}
            max={120000}
            value={budget}
            onChange={setBudget}
          />

          <SpeciesSelector value={species} onChange={setSpecies} />
        </div>

        <div>
          <h3 className="text-xs font-black text-forest mb-3 uppercase tracking-wider flex items-center gap-1.5">
            Projected Climate Outcomes
          </h3>
          <div className="grid gap-3">
            <MetricCard
              label="Peak Cooling Delta (ΔT)"
              value={metrics ? `-${metrics.average_temperature_reduction_celsius.toFixed(1)}` : '-'}
              unit="°C"
              trend="down"
              trendValue="Sub-50ms Cached"
              className={isSimulating ? 'opacity-50' : ''}
            />
            <MetricCard
              label="Thermal Comfort Index (UTCI)"
              value={metrics ? `+${metrics.thermal_comfort_improvement_pct.toFixed(0)}` : '-'}
              unit="%"
              trend="up"
              trendValue="Significant Relief"
              className={isSimulating ? 'opacity-50' : ''}
            />
            <MetricCard
              label="Avoided Energy Costs"
              value={metrics ? `$${metrics.estimated_annual_energy_savings_usd.toLocaleString()}` : '-'}
              unit="/ year"
              trend="up"
              trendValue="Building HVAC Savings"
              className={isSimulating ? 'opacity-50' : ''}
            />
          </div>
        </div>

        {/* Gemini AI Powered Climate Advisor Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-forest/5 via-mint to-leaf/10 border border-forest/15">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-forest text-white flex items-center justify-center">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-black text-forest uppercase tracking-wider">Gemini AI Climate Advisor</span>
            </div>
            {aiInsights?.esg_impact_rating && (
              <span className="px-2 py-0.5 rounded-full bg-forest text-white text-[10px] font-black flex items-center gap-1">
                <Award className="w-3 h-3 text-leaf" /> ESG Rating: {aiInsights.esg_impact_rating}
              </span>
            )}
          </div>

          <p className="text-xs text-slate/90 leading-relaxed mb-3">
            {aiInsights?.executive_summary || "Analyzing microclimate dynamics and carbon abatement with Gemini AI..."}
          </p>

          {aiInsights?.recommendations && (
            <div className="space-y-1.5 pt-2 border-t border-forest/10">
              <p className="text-[11px] font-bold text-forest">AI Optimization Strategy:</p>
              <ul className="text-[11px] text-slate/80 space-y-1 list-disc list-inside">
                {aiInsights.recommendations.slice(0, 2).map((rec: string, i: number) => (
                  <li key={i} className="leading-tight">{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <Button 
          variant={isSaved ? 'success' : 'primary'} 
          className="w-full h-11 text-sm font-black flex items-center justify-center gap-2"
          onClick={handleSave}
          disabled={isSimulating || isSaved}
        >
          {isSaved ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Greening Plan Approved
            </>
          ) : (
            'Save & Approve Greening Plan'
          )}
        </Button>
      </div>
    </div>
  );
};
