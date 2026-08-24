export interface User {
  id: string;
  email: string;
  role: string;
}

export interface AnalysisStartRequest {
  project_name: string;
  polygon_aoi: GeoJSONPolygon;
  target_date: string;
  granularity: string;
}

export interface AnalysisStartResponse {
  job_id: string;
  status: string;
  estimated_duration_sec: number;
}

export interface AnalysisStatusResponse {
  job_id: string;
  stage: string;
  progress_percentage: number;
  errors: string[];
}

export interface SimulationRequest {
  job_id: string;
  tree_count: number;
  species_id: string;
  budget_usd: number;
}

export interface CoolingMetrics {
  average_temperature_reduction_celsius: number;
  max_localized_cooling_celsius: number;
  thermal_comfort_improvement_pct: number;
  estimated_annual_energy_savings_usd: number;
}

export interface SimulationResponse {
  cooling_metrics: CoolingMetrics;
  optimized_plant_locations: GeoJSONFeatureCollection;
}

export interface Species {
  id: string;
  name: string;
  canopy_area_m2: number;
  etf_coefficient: number;
  cost_usd: number;
  max_height_m: number;
}

export interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: {
    type: 'Point' | 'Polygon' | 'LineString';
    coordinates: any;
  };
  properties: Record<string, any>;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}
