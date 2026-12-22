'use client';

import { useState, useEffect } from 'react';
import { Incident, HazardCategory } from '@/types';
import { clsx } from 'clsx';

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

const URGENCY_COLORS: Record<string, string> = {
  CRITICAL: '#DC2626',
  HIGH: '#EA580C',
  MEDIUM: '#CA8A04',
  LOW: '#16A34A',
};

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

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getHazardIcon(category: HazardCategory): string {
  const icons: Record<HazardCategory, string> = {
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

export function AlertsContent() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | HazardCategory>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadIncidents() {
      const data = await fetchIncidents();
      setIncidents(data);
      setLoading(false);
    }
    loadIncidents();
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    const matchesFilter = filter === 'all' || incident.hazardCategory === filter;
    const matchesSearch =
      incident.title.toLowerCase().includes(search.toLowerCase()) ||
      incident.description.toLowerCase().includes(search.toLowerCase()) ||
      incident.district?.toLowerCase().includes(search.toLowerCase()) ||
      incident.province?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const categories = Array.from(new Set(incidents.map((i) => i.hazardCategory))).sort();

  if (loading) {
    return (
      <section className="head">
        <div className="head-content">
          <p className="head-eyebrow">KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className="head-main">Alerts Center</h1>
          <p className="head-subtitle">Loading alerts...</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="head">
        <div className="head-content">
          <p className="head-eyebrow">KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className="head-main">Alerts Center</h1>
          <p className="head-subtitle">A clear view of advisories, so you can take the right next step.</p>
        </div>
      </section>

      <section className="alerts-filters">
        <div className="filters-container">
          <div className="search-box">
            <input
              type="search"
              placeholder="Search alerts by title, location, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              aria-label="Search alerts"
            />
          </div>
          <div className="category-filters" role="group" aria-label="Filter by hazard category">
            <button
              className={clsx('filter-btn', filter === 'all' && 'active')}
              onClick={() => setFilter('all')}
            >
              All Hazards
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                className={clsx('filter-btn', filter === cat && 'active')}
                onClick={() => setFilter(cat)}
                style={{ borderLeftColor: HAZARD_COLORS[cat] }}
              >
                {getHazardIcon(cat)} {cat.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="alerts-list" aria-label="Disaster alerts">
        {filteredIncidents.length === 0 ? (
          <div className="no-alerts">
            <p className="no-alerts-text">
              {search || filter !== 'all'
                ? 'No alerts match your current filters.'
                : 'No alerts at this time. Check back later.'}
            </p>
          </div>
        ) : (
          <div className="alerts-grid">
            {filteredIncidents.map((incident) => (
              <article
                key={incident.id}
                className="alert-card"
                style={{ borderLeftColor: HAZARD_COLORS[incident.hazardCategory] }}
              >
                <div className="alert-header">
                  <div className="alert-icon" style={{ backgroundColor: HAZARD_COLORS[incident.hazardCategory] }}>
                    {getHazardIcon(incident.hazardCategory)}
                  </div>
                  <div className="alert-meta">
                    <h3 className="alert-title">{incident.title}</h3>
                    <div className="alert-badges">
                      <span
                        className="urgency-badge"
                        style={{ backgroundColor: URGENCY_COLORS[incident.urgency] || '#6B7280' }}
                      >
                        {incident.urgency}
                      </span>
                      <span className="status-badge">{incident.status}</span>
                    </div>
                  </div>
                </div>
                <p className="alert-description">{incident.description}</p>
                <div className="alert-footer">
                  <div className="alert-location">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>
                      {incident.district}{incident.province && `, ${incident.province}`}
                    </span>
                  </div>
                  <time className="alert-time" dateTime={incident.reportedAt}>
                    {formatDate(incident.reportedAt)}
                  </time>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <style jsx>{`
        .head {
          padding: 60px 20px 30px;
          text-align: center;
          background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
        }
        .head-eyebrow {
          color: #c29a29;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 3px;
          margin-bottom: 12px;
        }
        .head-main {
          font-size: 42px;
          color: #102b50;
          margin-bottom: 12px;
          font-family: 'Oswald', sans-serif;
        }
        .head-main span {
          color: #c29a29;
        }
        .head-subtitle {
          font-size: 14px;
          color: #718096;
          font-weight: 400;
        }
        .alerts-filters {
          padding: 0 20px 30px;
        }
        .filters-container {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .search-box {
          width: 100%;
        }
        .search-input {
          width: 100%;
          padding: 14px 20px;
          font-size: 15px;
          border: 1px solid #e4eaf1;
          border-radius: 9px;
          background: white;
          color: #102b50;
          font-family: inherit;
        }
        .search-input:focus {
          outline: none;
          border-color: #e3c35e;
          box-shadow: 0 0 0 3px rgba(227, 195, 94, 0.2);
        }
        .category-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .filter-btn {
          padding: 10px 18px;
          font-size: 13px;
          font-weight: 500;
          color: #26364a;
          background: white;
          border: 1px solid #e4eaf1;
          border-left-width: 3px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .filter-btn:hover {
          border-color: #e3c35e;
          color: #102b50;
        }
        .filter-btn.active {
          border-color: #c29a29;
          background: #fffbf0;
          color: #102b50;
        }
        .alerts-list {
          padding: 0 20px 60px;
        }
        .alerts-grid {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }
        @media (min-width: 768px) {
          .alerts-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (min-width: 1024px) {
          .alerts-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .alert-card {
          background: white;
          border: 1px solid #e4eaf1;
          border-left-width: 4px;
          border-radius: 12px;
          padding: 20px;
          transition: all 0.2s;
        }
        .alert-card:hover {
          box-shadow: 0 8px 24px rgba(16, 43, 80, 0.08);
          border-color: #e3c35e;
        }
        .alert-header {
          display: flex;
          gap: 14px;
          margin-bottom: 12px;
        }
        .alert-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          flex-shrink: 0;
        }
        .alert-meta {
          flex: 1;
          min-width: 0;
        }
        .alert-title {
          font-size: 16px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 8px;
          line-height: 1.4;
        }
        .alert-badges {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .urgency-badge,
        .status-badge {
          padding: 4px 10px;
          font-size: 11px;
          font-weight: 600;
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .urgency-badge {
          color: white;
        }
        .status-badge {
          background: #eef3f8;
          color: #3d2b1f;
        }
        .alert-description {
          font-size: 14px;
          color: #4b5563;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .alert-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 1px solid #f1f3f5;
        }
        .alert-location {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #64748b;
        }
        .alert-time {
          font-size: 12px;
          color: #9aa8b7;
          white-space: nowrap;
        }
        .no-alerts {
          max-width: 1200px;
          margin: 60px auto;
          text-align: center;
          padding: 40px 20px;
        }
        .no-alerts-text {
          font-size: 16px;
          color: #718096;
        }
      `}</style>
    </>
  );
}