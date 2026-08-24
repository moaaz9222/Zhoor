'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { GeoJSONFeatureCollection } from '@/lib/types';

interface MapCanvasProps {
  center: [number, number]; // [lng, lat]
  zoom?: number;
  polygon?: any;
  thermalGrid?: any;
  satelliteFeatures?: any;
  shadowFeatures?: any;
  showHeatmap?: boolean;
  showSatellite?: boolean;
  showShading?: boolean;
  treeLocations?: GeoJSONFeatureCollection | null;
  onPolygonDrawn?: (geo: any) => void;
  className?: string;
}

export const MapCanvas: React.FC<MapCanvasProps> = ({ 
  center,
  zoom = 14.5,
  polygon,
  thermalGrid,
  satelliteFeatures,
  shadowFeatures,
  showHeatmap = true,
  showSatellite = true,
  showShading = false,
  treeLocations,
  onPolygonDrawn,
  className = '' 
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const LRef = useRef<any>(null);
  const drawnItemsRef = useRef<any>(null);

  // Layer references
  const polygonLayer = useRef<any>(null);
  const thermalLayerGroup = useRef<any>(null);
  const satelliteLayerGroup = useRef<any>(null);
  const shadingLayerGroup = useRef<any>(null);
  const treesLayerGroup = useRef<any>(null);

  // 1. Initialize Leaflet map & Leaflet-Draw once on client
  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      if (!mapContainer.current || map.current) return;

      const L = (await import('leaflet')).default;
      await import('leaflet-draw');
      if (!isMounted) return;
      LRef.current = L;

      const [lng, lat] = center;
      const m = L.map(mapContainer.current, {
        center: [lat, lng],
        zoom: zoom,
        zoomControl: true
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(m);

      // Setup Leaflet-Draw
      const drawnItems = new L.FeatureGroup();
      m.addLayer(drawnItems);
      drawnItemsRef.current = drawnItems;

      const drawControl = new (L.Control as any).Draw({
        position: 'topright',
        draw: {
          polygon: {
            allowIntersection: false,
            showArea: true,
            drawError: { color: '#e1e100', message: '<strong>Polygon shape error</strong>' },
            shapeOptions: { color: '#144D35', fillColor: '#6CB83A', fillOpacity: 0.3 }
          },
          rectangle: {
            shapeOptions: { color: '#144D35', fillColor: '#6CB83A', fillOpacity: 0.3 }
          },
          circle: false,
          circlemarker: false,
          marker: false,
          polyline: false
        },
        edit: {
          featureGroup: drawnItems,
          remove: true
        }
      });
      m.addControl(drawControl);

      m.on((L as any).Draw.Event.CREATED, (event: any) => {
        const layer = event.layer;
        drawnItems.clearLayers();
        drawnItems.addLayer(layer);
        const geojson = layer.toGeoJSON();
        if (onPolygonDrawn) {
          onPolygonDrawn(geojson.geometry);
        }
      });

      map.current = m;

      setTimeout(() => {
        if (m && isMounted) {
          m.invalidateSize();
        }
      }, 300);
    };

    initMap();

    return () => {
      isMounted = false;
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // 2. Reactively pan when center prop changes
  useEffect(() => {
    if (!map.current || !center) return;
    const [lng, lat] = center;
    map.current.flyTo([lat, lng], zoom, { duration: 1.2 });
  }, [center[0], center[1], zoom]);

  // 3. Reactively update AOI polygon
  useEffect(() => {
    if (!map.current || !LRef.current) return;
    const L = LRef.current;

    if (polygonLayer.current) {
      map.current.removeLayer(polygonLayer.current);
      polygonLayer.current = null;
    }

    if (polygon) {
      try {
        const feature = polygon.type === 'Feature' ? polygon : { type: 'Feature', geometry: polygon, properties: {} };
        polygonLayer.current = L.geoJSON(feature, {
          style: {
            color: '#144D35',
            weight: 3.5,
            opacity: 1,
            fillColor: '#6CB83A',
            fillOpacity: 0.1,
            dashArray: '6, 6'
          }
        }).addTo(map.current);

        const bounds = polygonLayer.current.getBounds();
        if (bounds && bounds.isValid()) {
          map.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
        }
      } catch (e) {
        console.warn('Polygon layer error:', e);
      }
    }
  }, [polygon]);

  // 4. Reactively render FortyGuard Thermal Heatmap Grid Mesh
  useEffect(() => {
    if (!map.current || !LRef.current) return;
    const L = LRef.current;

    if (thermalLayerGroup.current) {
      map.current.removeLayer(thermalLayerGroup.current);
      thermalLayerGroup.current = null;
    }

    if (showHeatmap && thermalGrid && thermalGrid.features) {
      const group = L.layerGroup();

      thermalGrid.features.forEach((feature: any) => {
        const coords = feature.geometry.coordinates[0];
        const latLngs = coords.map(([lng, lat]: [number, number]) => [lat, lng]);
        const props = feature.properties || {};

        const poly = L.polygon(latLngs, {
          color: '#FFFFFF',
          weight: 0.6,
          fillColor: props.color || '#EF4444',
          fillOpacity: 0.52
        });

        poly.bindPopup(`
          <div style="font-family: system-ui, -apple-system, sans-serif; padding: 4px; min-width: 180px;">
            <div style="font-size: 11px; font-weight: 900; color: #144D35; text-transform: uppercase;">🛰️ FortyGuard Micro-Cell (10m)</div>
            <div style="margin-top: 6px; font-size: 12px; line-height: 1.6; color: #1F2937;">
              <div><strong>Surface Temp (LST):</strong> <span style="color: ${props.color || '#EF4444'}; font-weight: 800;">${props.temperature}°C (${((props.temperature * 9/5) + 32).toFixed(1)}°F)</span></div>
              <div><strong>Surface Type:</strong> ${props.surface_type}</div>
              <div><strong>Plantable:</strong> <span style="color: ${props.is_plantable ? '#16A34A' : '#DC2626'}; font-weight: bold;">${props.is_plantable ? 'Yes (Candidate Zone)' : 'No (Structure/Water)'}</span></div>
              <div><strong>Shade Ratio:</strong> ${((props.shade_ratio || 0.2) * 100).toFixed(0)}%</div>
              <div><strong>Pedestrian Exposure:</strong> ${((props.pedestrian_exposure || 0.5) * 100).toFixed(0)}%</div>
            </div>
          </div>
        `);

        group.addLayer(poly);
      });

      group.addTo(map.current);
      thermalLayerGroup.current = group;
    }
  }, [showHeatmap, thermalGrid]);

  // 5. Reactively render Dynamic Satellite Buildings
  useEffect(() => {
    if (!map.current || !LRef.current) return;
    const L = LRef.current;

    if (satelliteLayerGroup.current) {
      map.current.removeLayer(satelliteLayerGroup.current);
      satelliteLayerGroup.current = null;
    }

    if (showSatellite && satelliteFeatures && satelliteFeatures.features) {
      const group = L.layerGroup();

      satelliteFeatures.features.forEach((feature: any) => {
        const coords = feature.geometry.coordinates[0];
        const latLngs = coords.map(([lng, lat]: [number, number]) => [lat, lng]);
        const props = feature.properties || {};

        const poly = L.polygon(latLngs, {
          color: '#2563EB',
          weight: 2,
          fillColor: '#3B82F6',
          fillOpacity: 0.4
        });

        poly.bindPopup(`
          <div style="font-family: system-ui, sans-serif; padding: 4px;">
            <strong style="color: #1E40AF;">🏢 Satellite Segmented Building</strong>
            <div style="font-size: 11px; color: #4B5563; margin-top: 4px;">
              <div>Type: ${props.structure_type || 'Commercial High-Rise'}</div>
              <div>Estimated Height: ${props.height_m || 35}m</div>
              <div>Surface Albedo: ${props.satellite_albedo || 0.18}</div>
            </div>
          </div>
        `);
        group.addLayer(poly);
      });

      group.addTo(map.current);
      satelliteLayerGroup.current = group;
    }
  }, [showSatellite, satelliteFeatures]);

  // 6. Reactively render Dynamic Street Shading
  useEffect(() => {
    if (!map.current || !LRef.current) return;
    const L = LRef.current;

    if (shadingLayerGroup.current) {
      map.current.removeLayer(shadingLayerGroup.current);
      shadingLayerGroup.current = null;
    }

    if (showShading && shadowFeatures && shadowFeatures.features) {
      const group = L.layerGroup();

      shadowFeatures.features.forEach((feature: any) => {
        const coords = feature.geometry.coordinates;
        const latLngs = coords.map(([lng, lat]: [number, number]) => [lat, lng]);
        const props = feature.properties || {};

        const polyline = L.polyline(latLngs, {
          color: '#6366F1',
          weight: 6,
          opacity: 0.75,
          dashArray: '8, 8'
        });

        polyline.bindPopup(`
          <div style="font-family: system-ui, sans-serif; padding: 4px;">
            <strong style="color: #4338CA;">🌤️ Street-Level Shadow Corridor</strong>
            <div style="font-size: 11px; color: #4B5563; margin-top: 4px;">
              <div>Intensity: ${props.shadow_intensity || 'Morning Shading'}</div>
              <div>Sky View Factor (SVF): ${props.svf || 0.35}</div>
            </div>
          </div>
        `);
        group.addLayer(polyline);
      });

      group.addTo(map.current);
      shadingLayerGroup.current = group;
    }
  }, [showShading, shadowFeatures]);

  // 7. Reactively render Optimized Tree Pins
  useEffect(() => {
    if (!map.current || !LRef.current) return;
    const L = LRef.current;

    if (treesLayerGroup.current) {
      map.current.removeLayer(treesLayerGroup.current);
      treesLayerGroup.current = null;
    }

    if (treeLocations && treeLocations.features) {
      const group = L.layerGroup();

      treeLocations.features.forEach((feature) => {
        if (feature.geometry && feature.geometry.type === 'Point') {
          const [lng, lat] = feature.geometry.coordinates;
          const props = feature.properties || {};

          const customIcon = L.divIcon({
            html: `
              <div style="
                background-color: #16A34A;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 2.5px solid #FFFFFF;
                box-shadow: 0 0 14px rgba(22, 163, 74, 1), 0 3px 6px rgba(0,0,0,0.4);
                display: flex;
                align-items: center;
                justify-content: center;
              "></div>
            `,
            className: 'custom-tree-pin',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });

          const marker = L.marker([lat, lng], { icon: customIcon });
          marker.bindPopup(`
            <div style="font-family: system-ui, sans-serif; padding: 6px; min-width: 170px;">
              <strong style="color: #144D35; font-size: 13px;">🌳 Optimized Tree Cluster</strong>
              <div style="font-size: 11px; color: #374151; margin-top: 6px; line-height: 1.6;">
                <div><strong>Trees in Cell:</strong> ${props.trees_in_cell || 5}</div>
                <div><strong>Cooling Delta (ΔT):</strong> <span style="color: #16A34A; font-weight: 800;">${props.cell_delta_t || -2.4}°C</span></div>
                <div><strong>Species:</strong> ${props.species || 'Northern Red Oak'}</div>
              </div>
            </div>
          `);
          group.addLayer(marker);
        }
      });

      group.addTo(map.current);
      treesLayerGroup.current = group;
    }
  }, [treeLocations]);

  return (
    <div 
      ref={mapContainer} 
      className={`w-full h-full relative z-0 ${className}`} 
      style={{ minHeight: '100%', minWidth: '100%' }}
    />
  );
};
