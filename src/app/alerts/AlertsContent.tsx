'use client';

import { useState, useEffect } from 'react';
import { Incident, HazardCategory } from '@/types';
import styles from './AlertsContent.module.css';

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

  return (
    <div className={styles.baseStyles}>
      {/* Global styles matching original alert_page.html and style.css */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: 'Poppins', sans-serif;
        }
        body {
          background: #f8fafc;
          color: #142b49;
        }
        .navbar {
          height: 85px;
          background: white;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 5%;
          position: sticky;
          top: 0;
          z-index: 1000;
          box-shadow: 0 2px 15px rgba(0,0,0,0.05);
        }
        .logo-link {
          background: #102b50;
          color: white;
          padding: 8px 22px;
          border-radius: 10px;
          font-size: 27px;
          font-weight: 800;
          letter-spacing: 4px;
          text-decoration: none;
        }
        .nav-links {
          display: flex;
          gap: 38px;
        }
        .nav-links a {
          text-decoration: none;
          color: #26364a;
          font-size: 14px;
          transition: 0.3s;
        }
        .nav-links a:hover,
        .nav-links a.active {
          color: #d7a928;
        }
        .nav-links a.active {
          border-bottom: 2px solid #ffd45a;
          padding-bottom: 8px;
        }
        .nav-actions {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .btn-primary {
          background: #ffd45a;
          color: #142b49;
          padding: 12px 20px;
          border-radius: 7px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
        }
        .nav-actions a:not(.btn-primary) {
          text-decoration: none;
          color: #26364a;
          font-size: 14px;
          font-weight: 500;
        }
        .nav-actions a:not(.btn-primary):hover {
          color: #d7a928;
        }
        @media(max-width: 900px) {
          .navbar {
            height: auto;
            padding: 18px 5%;
            flex-wrap: wrap;
            gap: 18px;
          }
          .nav-links {
            order: 3;
            width: 100%;
            justify-content: center;
            gap: 17px;
            flex-wrap: wrap;
          }
          .nav-links a {
            font-size: 12px;
          }
          .nav-actions {
            gap: 12px;
          }
          .btn-primary {
            font-size: 11px;
            padding: 9px 12px;
          }
        }
      `}</style>

      {/* Navbar matching original alert_page.html exactly */}
      <header className="navbar">
        <div className="logo">
          <a href="/" className="logo-link">JEEVAN</a>
        </div>

        <nav className="nav-links">
          <a href="/">Home</a>
          <a>How it works</a>
          <a href="/about">About us</a>
          <a href="/faq">FAQ</a>
        </nav>

        <div className="nav-actions">
          <a className="btn-primary" href="/alerts">View Alerts</a>
          <a href="/map">View Map</a>
        </div>
      </header>

      {/* Hero section matching original alert_page.html exactly */}
      <section className={styles.head}>
        <p className={styles.headEyebrow}>KNOW EARLIER. PREPARE BETTER.</p>
        <p className={styles.headMain}>Alerts Center</p>
        <p className={styles.headSubtitle}>A clear view of advisories, so you can take the right next step.</p>
      </section>

      {/* Filters and search - JEEVAN backend functionality */}
      {!loading && (
        <section className={styles.alertsFilters}>
          <div className={styles.filtersContainer}>
            <div className={styles.searchBox}>
              <input
                type="search"
                placeholder="Search alerts by title, location, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
                aria-label="Search alerts"
              />
            </div>
            <div className={styles.categoryFilters} role="group" aria-label="Filter by hazard category">
              <button
                className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
                onClick={() => setFilter('all')}
              >
                All Hazards
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`${styles.filterBtn} ${filter === cat ? styles.active : ''}`}
                  onClick={() => setFilter(cat)}
                  style={{ borderLeftColor: HAZARD_COLORS[cat] }}
                >
                  {getHazardIcon(cat)} {cat.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Incident list with JEEVAN backend functionality */}
      <section className={styles.alertsList} aria-label="Disaster alerts">
        {loading ? (
          <div className={styles.loadingState}>
            Loading alerts...
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className={styles.noAlerts}>
            <p className={styles.noAlertsText}>
              {search || filter !== 'all'
                ? 'No alerts match your current filters.'
                : 'No alerts at this time. Check back later.'}
            </p>
          </div>
        ) : (
          <div className={styles.alertsGrid}>
            {filteredIncidents.map((incident) => (
              <article
                key={incident.id}
                className={styles.alertCard}
                style={{ borderLeftColor: HAZARD_COLORS[incident.hazardCategory] }}
              >
                <div className={styles.alertHeader}>
                  <div className={styles.alertIcon} style={{ backgroundColor: HAZARD_COLORS[incident.hazardCategory] }}>
                    {getHazardIcon(incident.hazardCategory)}
                  </div>
                  <div className={styles.alertMeta}>
                    <h3 className={styles.alertTitle}>{incident.title}</h3>
                    <div className={styles.alertBadges}>
                      <span
                        className={styles.urgencyBadge}
                        style={{ backgroundColor: URGENCY_COLORS[incident.urgency] || '#6B7280' }}
                      >
                        {incident.urgency}
                      </span>
                      <span className={styles.statusBadge}>{incident.status}</span>
                    </div>
                  </div>
                </div>
                <p className={styles.alertDescription}>{incident.description}</p>
                <div className={styles.alertFooter}>
                  <div className={styles.alertLocation}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>
                      {incident.district}{incident.province && `, ${incident.province}`}
                    </span>
                  </div>
                  <time className={styles.alertTime} dateTime={incident.reportedAt}>
                    {formatDate(incident.reportedAt)}
                  </time>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <style jsx>{`
        .baseStyles {
          min-height: 100vh;
        }
        .head {
          background: #0b203b;
          padding: 80px 7% 70px;
          text-align: center;
          color: white;
        }
        .headEyebrow {
          color: #ffd45a;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 2px;
          margin-bottom: 12px;
          text-transform: uppercase;
        }
        .headMain {
          font-size: clamp(38px, 5vw, 65px);
          font-weight: 700;
          font-family: 'Oswald', sans-serif;
          margin-bottom: 16px;
        }
        .headSubtitle {
          font-size: 16px;
          line-height: 1.7;
          color: #b8c5d6;
          max-width: 650px;
          margin: 0 auto;
        }
        .alertsFilters {
          padding: 40px 7% 0;
        }
        .filtersContainer {
          max-width: 1250px;
          margin: 0 auto;
          display: flex;
          gap: 24px;
          flex-wrap: wrap;
          align-items: center;
        }
        .searchBox {
          flex: 1;
          min-width: 280px;
        }
        .searchInput {
          width: 100%;
          padding: 14px 18px;
          font-size: 14px;
          border: 1px solid #e4eaf1;
          border-radius: 10px;
          background: white;
          color: #142b49;
          outline: none;
          transition: all 0.2s ease;
        }
        .searchInput:focus {
          border-color: #c29a29;
          box-shadow: 0 0 0 3px rgba(194, 154, 41, 0.15);
        }
        .searchInput::placeholder {
          color: #9aa8b7;
        }
        .categoryFilters {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .filterBtn {
          padding: 10px 16px;
          font-size: 12px;
          font-weight: 500;
          color: #26364a;
          background: white;
          border: 1px solid #e4eaf1;
          border-left-width: 3px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
        }
        .filterBtn:hover {
          border-color: #c29a29;
          color: #142b49;
        }
        .filterBtn.active {
          background: #fffaf0;
          border-color: #ffd45a;
          color: #b08b27;
        }
        .alertsList {
          padding: 40px 7% 80px;
        }
        .alertsGrid {
          max-width: 1250px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .alertCard {
          background: white;
          border-radius: 12px;
          padding: 20px 24px;
          border: 1px solid #e4eaf1;
          border-left-width: 4px;
          transition: all 0.2s ease;
        }
        .alertCard:hover {
          box-shadow: 0 8px 24px rgba(16, 43, 80, 0.08);
          border-color: #c29a29;
        }
        .alertHeader {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 12px;
        }
        .alertIcon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          flex-shrink: 0;
        }
        .alertMeta {
          flex: 1;
          min-width: 0;
        }
        .alertTitle {
          font-size: 16px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 8px;
          line-height: 1.4;
        }
        .alertBadges {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .urgencyBadge {
          padding: 4px 10px;
          font-size: 10px;
          font-weight: 700;
          color: white;
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .statusBadge {
          padding: 4px 10px;
          font-size: 10px;
          font-weight: 600;
          color: #64748b;
          background: #f1f5f9;
          border-radius: 4px;
          text-transform: capitalize;
        }
        .alertDescription {
          font-size: 14px;
          color: #475569;
          line-height: 1.7;
          margin-bottom: 16px;
        }
        .alertFooter {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 16px;
          border-top: 1px solid #f1f5f9;
        }
        .alertLocation {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #64748b;
        }
        .alertLocation svg {
          color: #c29a29;
          flex-shrink: 0;
        }
        .alertTime {
          font-size: 12px;
          color: #9aa8b7;
          white-space: nowrap;
        }
        .loadingState,
        .noAlerts {
          text-align: center;
          padding: 60px 20px;
          color: #718096;
          font-size: 16px;
        }
        .noAlertsText {
          max-width: 400px;
          margin: 0 auto;
        }
        @media (max-width: 768px) {
          .head {
            padding: 60px 5% 50px;
          }
          .filtersContainer {
            flex-direction: column;
            align-items: stretch;
          }
          .searchBox {
            min-width: 0;
          }
          .categoryFilters {
            justify-content: flex-start;
          }
          .alertCard {
            padding: 16px;
          }
          .alertFooter {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}