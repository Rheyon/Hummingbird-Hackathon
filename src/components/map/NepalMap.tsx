'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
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

// Nepal geographic bounds with a small buffer (in [minLng, minLat, maxLng, maxLat] format)
const NEPAL_BOUNDS: [number, number, number, number] = [
  79.8,  // minLng (west)
  26.1,  // minLat (south)
  88.5,  // maxLng (east)
  30.7,  // maxLat (north)
];

// Map style for disaster intelligence - clean, minimal, Nepal-focused
const DISASTER_INTELLIGENCE_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  name: 'Nepal Disaster Intelligence',
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
      minzoom: 0,
      maxzoom: 19,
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
  glyphs: 'https://fonts.openmaptiles.org/{fontstack}/{range}.pbf',
  sprite: '',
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
  const [boundariesLoaded, setBoundariesLoaded] = useState(false);

  // Memoize GeoJSON data to avoid recreating on every render
  const incidentGeoJson = useMemo(() => ({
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
  }), [incidents]);

  // Add incident markers to map - defined before useEffects to avoid hoisting issues
  const addIncidentMarkers = useCallback((mapInstance: maplibregl.Map) => {
    // Remove ALL existing incident-related layers and sources (including clusters)
    ['incidents-layer', 'incidents-label', 'clusters', 'cluster-count'].forEach(layerId => {
      if (mapInstance.getLayer(layerId)) mapInstance.removeLayer(layerId);
    });
    if (mapInstance.getSource('incidents')) mapInstance.removeSource('incidents');

    mapInstance.addSource('incidents', { type: 'geojson', data: incidentGeoJson, cluster: true, clusterMaxZoom: 14, clusterRadius: 50 });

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
        'circle-opacity': 0.85,
      },
    });

    // Add cluster layers
    mapInstance.addLayer({
      id: 'clusters',
      type: 'circle',
      source: 'incidents',
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': [
          'step',
          ['get', 'point_count'],
          '#FF6B6B',
          10, '#FF8E3C',
          50, '#FF3B30',
        ],
        'circle-radius': [
          'step',
          ['get', 'point_count'],
          16,
          10, 22,
          50, 28,
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': '#FFFFFF',
      },
    });

    mapInstance.addLayer({
      id: 'cluster-count',
      type: 'symbol',
      source: 'incidents',
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['Inter Bold'],
        'text-size': 12,
      },
      paint: {
        'text-color': '#FFFFFF',
        'text-halo-color': '#000000',
        'text-halo-width': 1,
      },
    });

    // Add label layer for critical/high urgency
    mapInstance.addLayer({
      id: 'incidents-label',
      type: 'symbol',
      source: 'incidents',
      filter: ['in', 'urgency', 'CRITICAL', 'HIGH'] as any,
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

    mapInstance.on('click', 'clusters', (e) => {
      const features = mapInstance.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      if (features.length > 0) {
        const clusterId = features[0].properties?.cluster_id;
        if (clusterId !== undefined) {
          const source = mapInstance.getSource('incidents') as maplibregl.GeoJSONSource;
          source.getClusterExpansionZoom(clusterId).then((zoom: number) => {
            const clusterGeometry = features[0].geometry as GeoJSON.Point;
            mapInstance.easeTo({
              center: clusterGeometry.coordinates as [number, number],
              zoom: zoom,
            });
          }).catch(() => {
            // Ignore errors - cluster expansion failed
          });
        }
      }
    });

    mapInstance.on('mouseenter', 'incidents-layer', () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    });

    mapInstance.on('mouseenter', 'clusters', () => {
      mapInstance.getCanvas().style.cursor = 'pointer';
    });

    mapInstance.on('mouseleave', 'incidents-layer', () => {
      mapInstance.getCanvas().style.cursor = '';
    });

    mapInstance.on('mouseleave', 'clusters', () => {
      mapInstance.getCanvas().style.cursor = '';
    });
  }, [incidentGeoJson, incidents, onIncidentClick]);

  // Add Nepal boundary, province, and district layers
  const addBoundaryLayers = useCallback(async (mapInstance: maplibregl.Map) => {
    try {
      // Load GeoJSON files
      const [countryRes, provincesRes, districtsRes] = await Promise.all([
        fetch('/data/nepal-country.geojson'),
        fetch('/data/nepal-provinces.geojson'),
        fetch('/data/nepal-districts.geojson'),
      ]);

      if (!countryRes.ok || !provincesRes.ok || !districtsRes.ok) {
        throw new Error('Failed to load boundary data');
      }

      const countryData = await countryRes.json();
      const provincesData = await provincesRes.json();
      const districtsData = await districtsRes.json();

      // Add country boundary source
      mapInstance.addSource('nepal-country', {
        type: 'geojson',
        data: countryData,
      });

      // Add country boundary fill layer (subtle background for Nepal)
      mapInstance.addLayer({
        id: 'nepal-country-fill',
        type: 'fill',
        source: 'nepal-country',
        paint: {
          'fill-color': '#F5F0E8',
          'fill-opacity': 0.3,
        },
      });

      // Add country boundary line layer (prominent national border)
      mapInstance.addLayer({
        id: 'nepal-country-line',
        type: 'line',
        source: 'nepal-country',
        paint: {
          'line-color': '#8B4513',
          'line-width': 2.5,
          'line-opacity': 0.9,
        },
      });

      // Add provinces source
      mapInstance.addSource('nepal-provinces', {
        type: 'geojson',
        data: provincesData,
      });

      // Add province boundaries (clean, visible but not overwhelming)
      mapInstance.addLayer({
        id: 'nepal-provinces-line',
        type: 'line',
        source: 'nepal-provinces',
        paint: {
          'line-color': '#6B4F3D',
          'line-width': 1.5,
          'line-opacity': 0.7,
          'line-dasharray': [8, 4],
        },
      });

      // Add province labels
      mapInstance.addLayer({
        id: 'nepal-provinces-label',
        type: 'symbol',
        source: 'nepal-provinces',
        layout: {
          'text-field': ['get', 'shapeName'],
          'text-font': language === 'ne' ? ['Noto Sans Devanagari Bold'] : ['Inter Bold'],
          'text-size': 11,
          'text-anchor': 'center',
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: {
          'text-color': '#3D2B1F',
          'text-halo-color': '#F5F0E8',
          'text-halo-width': 2,
          'text-opacity': 0.85,
        },
        minzoom: 5,
      });

      // Add districts source
      mapInstance.addSource('nepal-districts', {
        type: 'geojson',
        data: districtsData,
      });

      // Add district boundaries (subtle, visible at higher zoom)
      mapInstance.addLayer({
        id: 'nepal-districts-line',
        type: 'line',
        source: 'nepal-districts',
        paint: {
          'line-color': '#8B7355',
          'line-width': 1,
          'line-opacity': 0.5,
        },
        minzoom: 7,
      });

      // Add district labels (only at high zoom)
      mapInstance.addLayer({
        id: 'nepal-districts-label',
        type: 'symbol',
        source: 'nepal-districts',
        layout: {
          'text-field': ['get', 'shapeName'],
          'text-font': language === 'ne' ? ['Noto Sans Devanagari Regular'] : ['Inter Regular'],
          'text-size': 9,
          'text-anchor': 'center',
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: {
          'text-color': '#5C4A3A',
          'text-halo-color': '#F5F0E8',
          'text-halo-width': 1.5,
          'text-opacity': 0.7,
        },
        minzoom: 9,
      });

      setBoundariesLoaded(true);
    } catch (error) {
      console.warn('Failed to load boundary layers:', error);
      setBoundariesLoaded(true); // Still mark as loaded to not block map
    }
  }, [language]);

  // Update boundary labels when language changes
  const updateBoundaryLabels = useCallback((mapInstance: maplibregl.Map) => {
    if (!boundariesLoaded) return;

    try {
      const fontFamily = language === 'ne' ? 'Noto Sans Devanagari' : 'Inter';

      if (mapInstance.getLayer('nepal-provinces-label')) {
        mapInstance.setLayoutProperty('nepal-provinces-label', 'text-font', [`${fontFamily} Bold`]);
      }
      if (mapInstance.getLayer('nepal-districts-label')) {
        mapInstance.setLayoutProperty('nepal-districts-label', 'text-font', [`${fontFamily} Regular`]);
      }
    } catch (e) {
      console.warn('Failed to update boundary labels:', e);
    }
  }, [language, boundariesLoaded]);

  // Get MapTiler API key from environment
  const maptilerKey = typeof window !== 'undefined' ? process.env.NEXT_PUBLIC_MAPTILER_API_KEY : undefined;

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    let mounted = true;

    try {
      // MapTiler vector tile style with language support, or fallback to custom OSM style
      const styleUrl = maptilerKey
        ? `https://api.maptiler.com/maps/streets/style.json?key=${maptilerKey}`
        : undefined;

      const initialMap = new maplibregl.Map({
        container: mapContainer.current,
        style: styleUrl || DISASTER_INTELLIGENCE_STYLE,
        center: [84.1240, 28.3949], // Nepal center
        zoom: 6,
        minZoom: 5.5,
        maxZoom: 16,
        maxBounds: NEPAL_BOUNDS,
        attributionControl: false,
        preserveDrawingBuffer: true,
      });

      initialMap.addControl(new maplibregl.NavigationControl(), 'top-right');
      initialMap.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');

      initialMap.on('load', () => {
        if (!mounted) return;

        // Set map language if using MapTiler
        const mapLanguage = language === 'ne' ? 'ne' : 'en';
        if (maptilerKey) {
          try {
            initialMap.setLayoutProperty('country-label', 'text-field', ['get', `name_${mapLanguage}`]);
            initialMap.setLayoutProperty('state-label', 'text-field', ['get', `name_${mapLanguage}`]);
            initialMap.setLayoutProperty('settlement-label', 'text-field', ['get', `name_${mapLanguage}`]);
            initialMap.setLayoutProperty('poi-label', 'text-field', ['get', `name_${mapLanguage}`]);

            // Reduce visual clutter - hide unnecessary labels for disaster intelligence
            ['road-label', 'waterway-label', 'natural-label', 'poi-label'].forEach(layerId => {
              if (initialMap.getLayer(layerId)) {
                initialMap.setLayoutProperty(layerId, 'visibility', 'none');
              }
            });
          } catch (e) {
            console.warn('Failed to set map language:', e);
          }
        }

        // Add boundary layers
        void addBoundaryLayers(initialMap);

        Promise.resolve().then(() => setMapLoaded(true));
        addIncidentMarkers(initialMap);
      });

      initialMap.on('error', (e) => {
        console.error('Map error:', e);
        console.error('Map error details:', {
          type: e.type,
          sourceId: e.sourceId,
          target: e.target,
          error: e.error?.message || e.error?.name || e.error,
          errorStack: e.error?.stack,
          isSourceLoaded: e.isSourceLoaded,
          tile: e.tile ? { coords: e.tile.coords, state: e.tile.state } : null,
          message: e.message
        });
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
  }, [addIncidentMarkers, addBoundaryLayers, maptilerKey, language]);

  // Update markers when incidents change
  useEffect(() => {
    if (!map.current || !mapLoaded) return;
    void addIncidentMarkers(map.current);
  }, [incidents, mapLoaded, addIncidentMarkers]);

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
          'circle-radius': 22,
          'circle-color': '#FFFFFF',
          'circle-stroke-width': 4,
          'circle-stroke-color': HAZARD_COLORS[selectedIncident.hazardCategory],
        },
      });

      // Fly to selected incident (but respect bounds)
      map.current.flyTo({
        center: [selectedIncident.longitude, selectedIncident.latitude],
        zoom: Math.min(10, 16), // Respect maxZoom
        duration: 1000,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIncident, mapLoaded]);

  // Update map language when language prop changes
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Update MapTiler language if available
    if (maptilerKey) {
      try {
        const mapLanguage = language === 'ne' ? 'ne' : 'en';
        map.current.setLayoutProperty('country-label', 'text-field', ['get', `name_${mapLanguage}`]);
        map.current.setLayoutProperty('state-label', 'text-field', ['get', `name_${mapLanguage}`]);
        map.current.setLayoutProperty('settlement-label', 'text-field', ['get', `name_${mapLanguage}`]);
        map.current.setLayoutProperty('poi-label', 'text-field', ['get', `name_${mapLanguage}`]);
      } catch (e) {
        console.warn('Failed to update map language:', e);
      }
    }

    // Update boundary labels
    updateBoundaryLabels(map.current);
  }, [language, mapLoaded, maptilerKey, updateBoundaryLabels]);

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