'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Incident, HazardCategory } from '@/types';
import { clsx } from 'clsx';

interface NepalMapProps {
  incidents: Incident[];
  selectedIncident?: Incident | null;
  onIncidentClick: (incident: Incident) => void;
  language: 'en' | 'ne';
  className?: string;
}

const HAZARD_COLORS: Record<HazardCategory, string> = {
  EARTHQUAKE: '#8B4513',
  FLOOD: '#1E90FF',
  LANDSLIDE: '#8B7355',
  FIRE: '#FF4500',
  STORM: '#4B0082',
  LIGHTNING: '#FFD700',
  THUNDERBOLT: '#FFD700',
  HAILSTORM: '#FF69B4',
  COLD_WAVE: '#00BFFF',
  HEAT_WAVE: '#FF0000',
  DROUGHT: '#FF8C00',
  EPIDEMIC: '#800080',
  ANIMAL_ATTACK: '#228B22',
  BOAT_CAPSIZE: '#00CED1',
  ROAD_ACCIDENT: '#FF6347',
  STRUCTURAL_COLLAPSE: '#696969',
  CHEMICAL_SPILL: '#32CD32',
  RADIATION: '#FFFF00',
  AVALANCHE: '#FFFFFF',
  GLACIAL_LAKE_OUTBURST: '#00BFFF',
  OTHER: '#808080',
};

const URGENCY_SIZES: Record<string, number> = {
  CRITICAL: 16,
  HIGH: 12,
  MODERATE: 10,
  LOW: 8,
};

export function NepalMap({
  incidents,
  selectedIncident,
  onIncidentClick,
  language,
  className
}: NepalMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // Add incident markers to map - defined before useEffects to avoid hoisting issues
  const addIncidentMarkers = (mapInstance: maplibregl.Map) => {
    // Remove existing layers and sources
    ['incidents-layer', 'incidents-label'].forEach(layerId => {
      if (mapInstance.getLayer(layerId)) mapInstance.removeLayer(layerId);
    });
    if (mapInstance.getSource('incidents')) mapInstance.removeSource('incidents');

    const geoJson = {
      type: 'FeatureCollection' as const,
      features: incidents.map(incident => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [incident.longitude, incident.latitude],
        },
        properties: {
          id: incident.id,
          title: incident.title,
          hazardCategory: incident.hazardCategory,
          urgency: incident.urgency,
          status: incident.status,
          severity: incident.severity,
        },
      })),
    };

    mapInstance.addSource('incidents', { type: 'geojson', data: geoJson });

    // Add circle layer for incidents
    mapInstance.addLayer({
      id: 'incidents-layer',
      type: 'circle',
      source: 'incidents',
      paint: {
        'circle-radius': [
          'interpolate',
          ['linear'],
          ['get', 'severity'],
          1, 6,
          5, 18,
        ],
        'circle-color': [
          'match',
          ['get', 'hazardCategory'],
          'EARTHQUAKE', '#8B4513',
          'FLOOD', '#1E90FF',
          'LANDSLIDE', '#8B7355',
          'FIRE', '#FF4500',
          'STORM', '#4B0082',
          'LIGHTNING', '#FFD700',
          'HAILSTORM', '#FF69B4',
          'COLD_WAVE', '#00BFFF',
          'HEAT_WAVE', '#FF0000',
          'DROUGHT', '#FF8C00',
          'EPIDEMIC', '#800080',
          'ANIMAL_ATTACK', '#228B22',
          'BOAT_CAPSIZE', '#00CED1',
          'ROAD_ACCIDENT', '#FF6347',
          'STRUCTURAL_COLLAPSE', '#696969',
          'CHEMICAL_SPILL', '#32CD32',
          'RADIATION', '#FFFF00',
          'AVALANCHE', '#FFFFFF',
          'GLACIAL_LAKE_OUTBURST', '#00BFFF',
          '#808080',
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': '#FFFFFF',
        'circle-opacity': 0.8,
      },
    });

    // Add label layer for critical/high urgency
    mapInstance.addLayer({
      id: 'incidents-label',
      type: 'symbol',
      source: 'incidents',
      filter: ['in', ['get', 'urgency'], 'CRITICAL', 'HIGH'] as any,
      layout: {
        'text-field': ['get', 'title'],
        'text-font': ['Noto Sans Devanagari Regular', 'Inter Regular'],
        'text-size': 10,
        'text-offset': [0, 1.5],
        'text-anchor': 'top',
        'text-allow-overlap': true,
      },
      paint: {
        'text-color': '#1F2937',
        'text-halo-color': '#FFFFFF',
        'text-halo-width': 1,
      },
    });

    // Add click handler
    mapInstance.on('click', 'incidents-layer', (e) => {
      const feature = e.features?.[0];
      if (feature) {
        const incident = incidents.find(i => i.id === feature.properties.id);
        if (incident) {
          onIncidentClick(incident);
        }
      }
    });

    mapInstance.on('mouseenter', 'incidents-layer', () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    });

    mapInstance.on('mouseleave', 'incidents-layer', () => {
      mapInstance.getCanvas().style.cursor = '';
    });
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    let mounted = true;

    try {
      const initialMap = new maplibregl.Map({
        container: mapContainer.current,
        style: {
          version: 8,
          sources: {
            'osm': {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors',
            },
          },
          layers: [
            {
              id: 'osm-layer',
              type: 'raster',
              source: 'osm',
              minzoom: 0,
              maxzoom: 19,
            },
          ],
        },
        center: [84.1240, 28.3949], // Nepal center
        zoom: 6.5,
        attributionControl: false,
      });

      initialMap.addControl(new maplibregl.NavigationControl(), 'top-right');
      initialMap.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');

      initialMap.on('load', () => {
        if (!mounted) return;
        Promise.resolve().then(() => setMapLoaded(true));
        addIncidentMarkers(initialMap);
      });

      initialMap.on('error', (e) => {
        console.error('Map error:', e);
        if (!mounted) return;
        Promise.resolve().then(() => setMapError('Failed to load map'));
      });

      map.current = initialMap;
    } catch (error) {
      console.error('Map initialization error:', error);
      if (!mounted) return;
      Promise.resolve().then(() => setMapError('Map initialization failed'));
    }

    return () => {
      mounted = false;
      map.current?.remove();
      map.current = null;
      Promise.resolve().then(() => setMapLoaded(false));
    };
  }, []);

  // Update markers when incidents change
  useEffect(() => {
    if (!map.current || !mapLoaded) return;
    void addIncidentMarkers(map.current);
  }, [incidents, mapLoaded, language]);

  // Highlight selected incident
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Remove previous highlight
    if (map.current.getLayer('selected-incident')) {
      map.current.removeLayer('selected-incident');
      map.current.removeSource('selected-incident');
    }

    if (selectedIncident) {
      map.current.addSource('selected-incident', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Point',
            coordinates: [selectedIncident.longitude, selectedIncident.latitude],
          },
        },
      });

      map.current.addLayer({
        id: 'selected-incident',
        type: 'circle',
        source: 'selected-incident',
        paint: {
          'circle-radius': 20,
          'circle-color': '#FFFFFF',
          'circle-stroke-width': 3,
          'circle-stroke-color': HAZARD_COLORS[selectedIncident.hazardCategory],
        },
      });

      // Fly to selected incident
      map.current.flyTo({
        center: [selectedIncident.longitude, selectedIncident.latitude],
        zoom: 10,
        duration: 1000,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIncident, mapLoaded, language]);

  if (mapError) {
    return (
      <div className={clsx('w-full h-[500px] rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center', className)}>
        <div className="text-center p-4">
          <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
          <p className="text-gray-600 dark:text-gray-400">{language === 'ne' ? 'नक्शा लोड गर्न असफल भयो' : 'Failed to load map'}</p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">{mapError}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mapContainer}
      className={clsx('w-full h-[500px] rounded-xl', className)}
      role="application"
      aria-label={language === 'ne' ? 'नेपाल आपतकालीन घटनाहरूको नक्शा' : 'Nepal Emergency Incidents Map'}
    />
  );
}