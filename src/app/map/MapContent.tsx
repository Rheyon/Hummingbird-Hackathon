'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Incident } from '@/types';
import { clsx } from 'clsx';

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
      <section className="map-section">
        <div className="map-header">
          <p className="map-eyebrow">KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className="map-title">Disaster Intelligence Map</h1>
          <p className="map-subtitle">Real-time incident visualization across Nepal</p>
        </div>
        <div className="map-wrapper">
          <div className="w-full h-[500px] rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <p className="text-gray-600 dark:text-gray-400">Loading map...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="map-section">
        <div className="map-header">
          <p className="map-eyebrow">KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className="map-title">Disaster Intelligence Map</h1>
          <p className="map-subtitle">Real-time incident visualization across Nepal</p>
        </div>

        <div className="map-controls">
          <div className="controls-left">
            <div className="language-toggle" role="group" aria-label="Language">
              <button
                className={clsx('lang-btn', language === 'en' && 'active')}
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
              >
                English
              </button>
              <button
                className={clsx('lang-btn', language === 'ne' && 'active')}
                onClick={() => setLanguage('ne')}
                aria-pressed={language === 'ne'}
              >
                नेपाली
              </button>
            </div>
            <div className="filter-select">
              <label htmlFor="hazard-filter" className="sr-only">Filter by hazard type</label>
              <select
                id="hazard-filter"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="filter-dropdown"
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
          <div className="controls-right">
            <span className="incident-count">
              {filteredIncidents.length} {filteredIncidents.length === 1 ? 'incident' : 'incidents'} shown
            </span>
          </div>
        </div>

        <div className="map-wrapper">
          {mapError && (
            <div className="map-error" role="alert">
              <p>{language === 'ne' ? 'नक्शा लोड गर्न असफल भयो' : 'Failed to load map'}</p>
              <p className="error-detail">{mapError}</p>
            </div>
          )}
          <NepalMap
            incidents={filteredIncidents}
            selectedIncident={selectedIncident}
            onIncidentClick={handleIncidentClick}
            language={language}
            className="nepal-map"
          />
        </div>

        {selectedIncident && (
          <aside className="incident-sidebar" role="complementary" aria-label="Incident details">
            <div className="sidebar-content">
              <button
                className="sidebar-close"
                onClick={() => setSelectedIncident(null)}
                aria-label="Close incident details"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
              <div className="incident-detail">
                <div
                  className="incident-category-badge"
                  style={{ backgroundColor: getHazardColor(selectedIncident.hazardCategory) }}
                >
                  {getHazardIcon(selectedIncident.hazardCategory)} {selectedIncident.hazardCategory.replace(/_/g, ' ')}
                </div>
                <h2 className="incident-title">{selectedIncident.title}</h2>
                <div className="incident-meta">
                  <div className="meta-item">
                    <span className="meta-label">Urgency</span>
                    <span
                      className="meta-value urgency"
                      style={{ backgroundColor: getUrgencyColor(selectedIncident.urgency) }}
                    >
                      {selectedIncident.urgency}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Status</span>
                    <span className="meta-value status">{selectedIncident.status}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Severity</span>
                    <span className="meta-value">{selectedIncident.severity}/5</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Location</span>
                    <span className="meta-value">
                      {selectedIncident.district}{selectedIncident.province && `, ${selectedIncident.province}`}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Reported</span>
                    <span className="meta-value">{new Date(selectedIncident.reportedAt).toLocaleString()}</span>
                  </div>
                </div>
                <p className="incident-description">{selectedIncident.description}</p>
                {selectedIncident.advice && (
                  <div className="incident-advice">
                    <h3>{language === 'ne' ? 'सुरक्षा सल्लाह' : 'Safety Advice'}</h3>
                    <p>{selectedIncident.advice}</p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        )}
      </section>

      <style jsx>{`
        .map-section {
          padding: 20px;
          max-width: 1400px;
          margin: 0 auto;
        }
        .map-header {
          text-align: center;
          margin-bottom: 24px;
        }
        .map-eyebrow {
          color: #c29a29;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 3px;
          margin-bottom: 12px;
        }
        .map-title {
          font-size: 36px;
          color: #102b50;
          margin-bottom: 8px;
          font-family: 'Oswald', sans-serif;
        }
        .map-title span {
          color: #c29a29;
        }
        .map-subtitle {
          font-size: 15px;
          color: #718096;
        }
        .map-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .controls-left {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .language-toggle {
          display: flex;
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 8px;
          overflow: hidden;
        }
        .lang-btn {
          padding: 8px 16px;
          font-size: 13px;
          font-weight: 500;
          color: #26364a;
          background: transparent;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        }
        .lang-btn:hover {
          background: #f8fafc;
        }
        .lang-btn.active {
          background: #102b50;
          color: white;
        }
        .filter-select {
          position: relative;
        }
        .filter-dropdown {
          padding: 8px 36px 8px 14px;
          font-size: 13px;
          font-weight: 500;
          color: #26364a;
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 8px;
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
        }
        .filter-dropdown:focus {
          outline: none;
          border-color: #c29a29;
          box-shadow: 0 0 0 3px rgba(194, 154, 41, 0.2);
        }
        .controls-right {
          display: flex;
          align-items: center;
        }
        .incident-count {
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }
        .map-wrapper {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 24px rgba(16, 43, 80, 0.08);
        }
        .nepal-map {
          width: 100%;
          height: 500px;
        }
        .map-error {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          text-align: center;
          z-index: 10;
        }
        .map-error p {
          font-size: 16px;
          color: #dc2626;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .error-detail {
          font-size: 13px;
          color: #991b1b;
        }
        .incident-sidebar {
          position: fixed;
          top: 80px;
          right: 20px;
          width: 380px;
          max-height: calc(100vh - 100px);
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 40px rgba(16, 43, 80, 0.15);
          border: 1px solid #e4eaf1;
          z-index: 50;
          overflow: hidden;
          animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .sidebar-content {
          padding: 24px;
          max-height: 100%;
          overflow-y: auto;
        }
        .sidebar-close {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #f1f3f5;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #64748b;
          transition: all 0.2s;
        }
        .sidebar-close:hover {
          background: #e4eaf1;
          color: #102b50;
        }
        .incident-detail {
          padding-top: 8px;
        }
        .incident-category-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          font-size: 12px;
          font-weight: 600;
          color: white;
          border-radius: 6px;
          margin-bottom: 16px;
        }
        .incident-title {
          font-size: 20px;
          font-weight: 700;
          color: #102b50;
          margin-bottom: 16px;
          line-height: 1.3;
        }
        .incident-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 20px;
        }
        .meta-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .meta-label {
          font-size: 11px;
          font-weight: 600;
          color: #9aa8b7;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .meta-value {
          font-size: 13px;
          color: #102b50;
          font-weight: 500;
        }
        .meta-value.urgency {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 4px;
          color: white;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .meta-value.status {
          background: #eef3f8;
          color: #3d2b1f;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .incident-description {
          font-size: 14px;
          color: #4b5563;
          line-height: 1.7;
          margin-bottom: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid #f1f3f5;
        }
        .incident-advice {
          background: #fffbf0;
          border: 1px solid #fde68a;
          border-radius: 10px;
          padding: 16px;
        }
        .incident-advice h3 {
          font-size: 14px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 8px;
        }
        .incident-advice p {
          font-size: 13px;
          color: #78350f;
          line-height: 1.6;
        }
        @media (max-width: 1024px) {
          .incident-sidebar {
            position: fixed;
            top: auto;
            bottom: 0;
            left: 0;
            right: 0;
            width: 100%;
            max-height: 60vh;
            border-radius: 16px 16px 0 0;
          }
          .map-controls {
            flex-direction: column;
            align-items: stretch;
          }
          .controls-left {
            justify-content: space-between;
          }
        }
        @media (max-width: 640px) {
          .map-section {
            padding: 12px;
          }
          .map-title {
            font-size: 28px;
          }
          .filter-dropdown {
            width: 100%;
          }
          .controls-left {
            flex-direction: column;
            align-items: stretch;
          }
          .language-toggle {
            width: 100%;
          }
          .lang-btn {
            flex: 1;
          }
        }
      `}</style>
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