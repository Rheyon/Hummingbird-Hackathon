'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Incident } from '@/types';
import { clsx } from 'clsx';
import styles from './MapContent.module.css';

const NepalMap = dynamic(() => import('@/components/map/NepalMap').then((mod) => mod.NepalMap), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[500px] rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
      <div className="text-center p-4">
        <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
        <p className="text-gray-600 dark:text-gray-400">Loading map...</p>
      </div>
    </div>
  ),
});

async function fetchIncidents(): Promise<Incident[]> {
  try {
    const res = await fetch('/api/incidents');
    if (!res.ok) return [];
    const data = await res.json();
    return data.incidents || [];
  } catch {
    return [];
  }
}

function getHazardIcon(category: string): string {
  const icons: Record<string, string> = {
    EARTHQUAKE: '🌍',
    FLOOD: '🌊',
    LANDSLIDE: '🏔️',
    FIRE: '🔥',
    STORM: '🌪️',
    LIGHTNING: '⚡',
    THUNDERBOLT: '⚡',
    HAILSTORM: '🧊',
    COLD_WAVE: '🧊',
    HEAT_WAVE: '☀️',
    DROUGHT: '🏜️',
    EPIDEMIC: '🦠',
    ANIMAL_ATTACK: '🐅',
    BOAT_CAPSIZE: '🚤',
    ROAD_ACCIDENT: '🚗',
    STRUCTURAL_COLLAPSE: '🏢',
    CHEMICAL_SPILL: '☣️',
    RADIATION: '☢️',
    AVALANCHE: '🏔️',
    GLACIAL_LAKE_OUTBURST: '🏔️',
    OTHER: '⚠️',
  };
  return icons[category] || '⚠️';
}

const HAZARD_CATEGORIES = [
  'EARTHQUAKE',
  'FLOOD',
  'LANDSLIDE',
  'FIRE',
  'STORM',
  'LIGHTNING',
  'THUNDERBOLT',
  'HAILSTORM',
  'COLD_WAVE',
  'HEAT_WAVE',
  'DROUGHT',
  'EPIDEMIC',
  'ANIMAL_ATTACK',
  'BOAT_CAPSIZE',
  'ROAD_ACCIDENT',
  'STRUCTURAL_COLLAPSE',
  'CHEMICAL_SPILL',
  'RADIATION',
  'AVALANCHE',
  'GLACIAL_LAKE_OUTBURST',
  'OTHER',
] as const;

export function MapContent() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [language, setLanguage] = useState<'en' | 'ne'>('en');
  const [filter, setFilter] = useState<string>('all');
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    async function loadIncidents() {
      const data = await fetchIncidents();
      setIncidents(data);
      setLoading(false);
    }
    loadIncidents();
  }, []);

  const filteredIncidents = filter === 'all' ? incidents : incidents.filter((i) => i.hazardCategory === filter);

  const handleIncidentClick = useCallback((incident: Incident) => {
    setSelectedIncident(incident === selectedIncident ? null : incident);
  }, [selectedIncident]);

  if (loading) {
    return (
      <section className={styles.mapSection}>
        <div className={styles.mapHeader}>
          <p className={styles.mapEyebrow}>KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className={styles.mapTitle}>Disaster Intelligence Map</h1>
          <p className={styles.mapSubtitle}>Real-time incident visualization across Nepal</p>
        </div>
        <div className={styles.mapWrapper}>
          <div className="w-full h-[500px] rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <p className="text-gray-600 dark:text-gray-400">Loading map...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className={styles.mapSection}>
        <div className={styles.mapHeader}>
          <p className={styles.mapEyebrow}>KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className={styles.mapTitle}>Disaster Intelligence Map</h1>
          <p className={styles.mapSubtitle}>Real-time incident visualization across Nepal</p>
        </div>

        <div className={styles.mapControls}>
          <div className={styles.controlsLeft}>
            <div className={styles.languageToggle} role="group" aria-label="Language">
              <button
                className={clsx(styles.langBtn, language === 'en' && styles.langBtnActive)}
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
              >
                English
              </button>
              <button
                className={clsx(styles.langBtn, language === 'ne' && styles.langBtnActive)}
                onClick={() => setLanguage('ne')}
                aria-pressed={language === 'ne'}
              >
                नेपाली
              </button>
            </div>
            <div className={styles.filterSelect}>
              <label htmlFor="hazard-filter" className="sr-only">Filter by hazard type</label>
              <select
                id="hazard-filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={styles.filterDropdown}
              >
                <option value="all">All Hazards</option>
                {HAZARD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {getHazardIcon(cat)} {cat.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.controlsRight}>
            <span className={styles.incidentCount}>
              {filteredIncidents.length} {filteredIncidents.length === 1 ? 'incident' : 'incidents'} shown
            </span>
          </div>
        </div>

        <div className={styles.mapWrapper}>
          {mapError && (
            <div className={styles.mapError} role="alert">
              <p className={styles.mapErrorP}>{language === 'ne' ? 'नक्शा लोड गर्न असफल भयो' : 'Failed to load map'}</p>
              <p className={styles.errorDetail}>{mapError}</p>
            </div>
          )}
          <NepalMap
            incidents={filteredIncidents}
            selectedIncident={selectedIncident}
            onIncidentClick={handleIncidentClick}
            language={language}
            className={styles.nepalMap}
          />
        </div>

        {selectedIncident && (
          <aside className={styles.incidentSidebar} role="complementary" aria-label="Incident details">
            <div className={styles.sidebarContent}>
              <button
                className={styles.sidebarClose}
                onClick={() => setSelectedIncident(null)}
                aria-label="Close incident details"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
              <div className={styles.incidentDetail}>
                <div
                  className={styles.incidentCategoryBadge}
                  style={{ backgroundColor: getHazardColor(selectedIncident.hazardCategory) }}
                >
                  {getHazardIcon(selectedIncident.hazardCategory)} {selectedIncident.hazardCategory.replace(/_/g, ' ')}
                </div>
                <h2 className={styles.incidentTitle}>{selectedIncident.title}</h2>
                <div className={styles.incidentMeta}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Urgency</span>
                    <span
                      className={styles.metaValueUrgency}
                      style={{ backgroundColor: getUrgencyColor(selectedIncident.urgency) }}
                    >
                      {selectedIncident.urgency}
                    </span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Status</span>
                    <span className={styles.metaValueStatus}>{selectedIncident.status}</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Severity</span>
                    <span className={styles.metaValue}>{selectedIncident.severity}/5</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Location</span>
                    <span className={styles.metaValue}>
                      {selectedIncident.district}{selectedIncident.province && `, ${selectedIncident.province}`}
                    </span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Reported</span>
                    <span className={styles.metaValue}>{new Date(selectedIncident.reportedAt).toLocaleString()}</span>
                  </div>
                </div>
                <p className={styles.incidentDescription}>{selectedIncident.description}</p>
                {selectedIncident.advice && (
                  <div className={styles.incidentAdvice}>
                    <h3 className={styles.incidentAdviceH3}>{language === 'ne' ? 'सुरक्षा सल्लाह' : 'Safety Advice'}</h3>
                    <p className={styles.incidentAdviceP}>{selectedIncident.advice}</p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        )}
      </section>
    </>
  );
}

function getHazardColor(category: string): string {
  const colors: Record<string, string> = {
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
  return colors[category] || '#808080';
}

function getUrgencyColor(urgency: string): string {
  const colors: Record<string, string> = {
    CRITICAL: '#DC2626',
    HIGH: '#EA580C',
    MEDIUM: '#CA8A04',
    LOW: '#16A34A',
  };
  return colors[urgency] || '#6B7280';
}