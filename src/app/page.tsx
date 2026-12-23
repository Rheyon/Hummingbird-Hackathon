'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { Incident } from '@/types';
import Image from 'next/image';

async function fetchLatestIncidents(): Promise<Incident[]> {
  try {
    const res = await fetch('/api/incidents?limit=3');
    if (!res.ok) return [];
    const data = await res.json();
    return data.incidents || [];
  } catch {
    return [];
  }
}

const HAZARD_ICONS: Record<string, string> = {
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

const HAZARD_COLORS: Record<string, string> = {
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

function getHazardIcon(category: string): string {
  return HAZARD_ICONS[category] || '⚠️';
}

function getHazardColor(category: string): string {
  return HAZARD_COLORS[category] || '#808080';
}

function getUrgencyColor(urgency: string): string {
  return URGENCY_COLORS[urgency] || '#6B7280';
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

export default function HomePage() {
  const [latestIncidents, setLatestIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<'en' | 'ne'>('en');

  useEffect(() => {
    async function loadIncidents() {
      const data = await fetchLatestIncidents();
      setLatestIncidents(data);
      setLoading(false);
    }
    loadIncidents();
  }, []);

  return (
    <>
      {/* Hero Section - matching original main.html exactly */}
      <header className="home-hero" role="banner">
        <Image
          src="/hero_bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="hero-bg"
          aria-hidden="true"
          quality={85}
        />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-main">
            <p className="hero-top">KNOW EARLIER. PREPARE BETTER.</p>

            <h1 className="hero-title">
              Before the unexpected,<br />
              <span className="highlight">Be prepared.</span>
            </h1>

            <p className="hero-subtitle">
              Disasters don't wait. Neither should we. Building an AI-powered companion for awareness, early alerts, and a safer tomorrow.
            </p>

            <div className="hero-buttons">
              <Link href="/map" className="btn-primary">
                View Map →
              </Link>
              <Link href="/about" className="btn-secondary">
                Discover how it works →
              </Link>
            </div>

            <p className="hero-note">Built for Nepal. Designed around you.</p>
          </div>
        </div>
      </header>

      {/* Alert Banner - from original main.html */}
      <section className="alert-banner" aria-labelledby="alert-banner-heading">
        <div className="alert-banner-container">
          <div className="alert-banner-content">
            <svg className="alert-banner-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <h2 id="alert-banner-heading" className="alert-banner-title">
              Awareness is the first step to safety.
            </h2>
            <p className="alert-banner-text">Explore advisories and learn what to look out for.</p>
          </div>
          <Link href="/alerts" className="alert-banner-link">
            <span>View alert center →</span>
          </Link>
        </div>
      </section>

      <main>
        {/* Preparation Section - from original main.html */}
        <section className="prep-section" aria-labelledby="prep-heading">
          <div className="prep-container">
            <p className="prep-eyebrow" id="prep-heading">A LITTLE KNOWLEDGE. A LOT MORE CONFIDENCE</p>
            <h1 className="prep-hook">Stay informed. Stay ready.</h1>
            <p className="prep-subtitle-intro">Check out some information about how to become prepared for Nepal's most common disasters.</p>

            <div className="prep-grid">
              <div className="prep-div">
                <p className="prep-title">Flood preparedness</p>
                <p className="prep-subtitle">Know your surroundings. Stay one step ahead of rising water.</p>
                <Link href="/prepare/flood" className="link-learn">Learn how to prepare →</Link>
              </div>

              <div className="prep-div">
                <p className="prep-title">Earthquake readiness</p>
                <p className="prep-subtitle">Small steps today can make a big difference when the ground shakes.</p>
                <Link href="/prepare/earthquake" className="link-learn">Learn how to prepare →</Link>
              </div>

              <div className="prep-div">
                <p className="prep-title">Extreme weather</p>
                <p className="prep-subtitle">Understand the signs. Make a plan before the forecast changes.</p>
                <Link href="/prepare/weather" className="link-learn">Learn how to prepare →</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Live Alerts Preview - JEEVAN backend functionality preserved */}
        <section className="live-alerts-section" aria-labelledby="live-alerts-heading">
          <div className="live-alerts-container">
            <div className="live-alerts-header">
              <h2 id="live-alerts-heading" className="live-alerts-title">Latest Alerts</h2>
              <div className="language-toggle" role="group" aria-label="Language">
                <button
                  className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                >
                  EN
                </button>
                <button
                  className={`lang-btn ${language === 'ne' ? 'active' : ''}`}
                  onClick={() => setLanguage('ne')}
                  aria-pressed={language === 'ne'}
                >
                  ने
                </button>
              </div>
            </div>
            <div className="live-alerts-content">
              {loading ? (
                <div className="incident-skeleton">
                  <div className="skeleton-item" />
                  <div className="skeleton-item" />
                  <div className="skeleton-item" />
                </div>
              ) : latestIncidents.length === 0 ? (
                <p className="no-incidents">No active alerts at this time</p>
              ) : (
                <div className="incident-preview">
                  {latestIncidents.map((incident) => {
                    const hazardColor = getHazardColor(incident.hazardCategory);
                    const urgencyColor = getUrgencyColor(incident.urgency);
                    return (
                      <Link key={incident.id} href={`/alerts/${incident.id}`} className="incident-card">
                        <span
                          className="incident-badge"
                          style={{ backgroundColor: hazardColor } as React.CSSProperties}
                        >
                          {getHazardIcon(incident.hazardCategory)} {incident.hazardCategory.replace(/_/g, ' ')}
                        </span>
                        <div className="incident-info">
                          <h4 className="incident-title">{incident.title}</h4>
                          <div className="incident-meta">
                            <span className="incident-location">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                              </svg>
                              {incident.district}{incident.province && `, ${incident.province}`}
                            </span>
                            <span
                              className="incident-urgency"
                              style={{ backgroundColor: urgencyColor } as React.CSSProperties}
                            >
                              {incident.urgency}
                            </span>
                          </div>
                        </div>
                        <span className="incident-time">{formatTimeAgo(incident.reportedAt)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
              <Link href="/alerts" className="view-all">
                View all alerts →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="footer-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-logo">JEEVAN</div>
              <p>Nepal's First AI-Powered Disaster Intelligence Platform</p>
              <p className="footer-tagline">Life</p>
            </div>
            <nav className="footer-nav" aria-label="Footer navigation">
              <div className="footer-nav-group">
                <h4>Platform</h4>
                <ul>
                  <li><Link href="/alerts">Alerts</Link></li>
                  <li><Link href="/map">Map</Link></li>
                  <li><Link href="/about">About</Link></li>
                  <li><Link href="/faq">FAQ</Link></li>
                </ul>
              </div>
              <div className="footer-nav-group">
                <h4>Prepare</h4>
                <ul>
                  <li><Link href="/prepare/flood">Flood Preparedness</Link></li>
                  <li><Link href="/prepare/earthquake">Earthquake Readiness</Link></li>
                  <li><Link href="/prepare/weather">Extreme Weather</Link></li>
                  <li><Link href="/alerts">Subscribe</Link></li>
                </ul>
              </div>
              <div className="footer-nav-group">
                <h4>Developers</h4>
                <ul>
                  <li><Link href="/api/docs">API Docs</Link></li>
                  <li><Link href="/webhooks">Webhooks</Link></li>
                  <li><Link href="/data">Open Data</Link></li>
                  <li><Link href="/integrations">Integrations</Link></li>
                </ul>
              </div>
              <div className="footer-nav-group">
                <h4>Legal</h4>
                <ul>
                  <li><Link href="/privacy">Privacy Policy</Link></li>
                  <li><Link href="/terms">Terms of Service</Link></li>
                  <li><Link href="/accessibility">Accessibility</Link></li>
                  <li><Link href="/cookies">Cookie Policy</Link></li>
                </ul>
              </div>
            </nav>
          </div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} JEEVAN. All rights reserved.</p>
            <p className="footer-partners">In partnership with NDRRMA, DHM, ICIMOD, OpenStreetMap &amp; MapTiler</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        :global(html) {
          scroll-behavior: smooth;
        }
        .home-hero {
          position: relative;
          height: 580px;
          display: flex;
          flex-direction: column;
          color: white;
          overflow: hidden;
        }
        .hero-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
          object-fit: cover;
        }
        .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(15, 26, 46, 0.95) 0%, rgba(26, 42, 74, 0.9) 100%);
          z-index: 1;
        }
        .hero-content {
          position: relative;
          z-index: 2;
          flex: 1;
          display: flex;
          flex-direction: column;
          max-width: 1400px;
          margin: 0 auto;
          padding: 60px 80px;
          width: 100%;
        }
        .hero-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          padding: 0;
          width: 100%;
        }
        .hero-top {
          margin-top: 50px;
          color: rgb(251, 202, 76);
          font-family: 'Oswald', sans-serif;
          font-size: 16px;
          letter-spacing: 1px;
        }
        .hero-title {
          font-size: 60px;
          font-weight: 400;
          line-height: 1.15;
          margin-bottom: 20px;
          font-family: 'Oswald', sans-serif;
          max-width: 900px;
          color: white;
        }
        .hero-title .highlight {
          color: rgb(251, 202, 76);
        }
        .hero-subtitle {
          font-size: 16px;
          line-height: 1.7;
          color: #b8c5d6;
          max-width: 720px;
          margin: 0 0 24px;
          letter-spacing: 0.5px;
        }
        .hero-buttons {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
        }
        .btn-primary {
          font-size: 16px;
          background-color: rgb(251, 202, 76);
          color: rgb(0, 26, 69);
          padding: 10px 20px;
          border-radius: 4px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .btn-primary:hover {
          background: #d4ac3a;
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(194, 154, 41, 0.4);
        }
        .btn-secondary {
          color: white;
          font-size: 16px;
          border: 2px solid white;
          border-radius: 4px;
          padding: 10px 20px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .btn-secondary:hover {
          background: rgba(194, 154, 41, 0.1);
          border-color: rgb(251, 202, 76);
          color: rgb(251, 202, 76);
          transform: translateY(-2px);
        }
        .hero-note {
          font-size: 12px;
          color: #8b9dc3;
          font-style: italic;
        }
        .alert-banner {
          background: rgb(255, 238, 194);
          color: rgb(0, 26, 69);
          padding: 16px 20px;
          margin: 0;
        }
        .alert-banner-container {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
        }
        .alert-banner-content {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .alert-banner-icon {
          flex-shrink: 0;
          color: rgb(0, 26, 69);
        }
        .alert-banner-title {
          font-size: 17px;
          font-weight: 800;
          font-family: 'Oswald', sans-serif;
          margin: 0;
        }
        .alert-banner-text {
          font-size: 14px;
          margin: 0;
        }
        .alert-banner-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: rgb(0, 26, 69);
          color: rgb(255, 238, 194);
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          border-radius: 8px;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .alert-banner-link:hover {
          background: #0f1a2e;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(16, 43, 80, 0.3);
        }
        @media (max-width: 640px) {
          .alert-banner-container {
            flex-direction: column;
            align-items: stretch;
            text-align: center;
          }
          .alert-banner-content {
            align-items: center;
          }
          .alert-banner-link {
            justify-content: center;
          }
        }
        .prep-section {
          padding: 80px 20px;
          background: aliceblue;
        }
        .prep-container {
          max-width: 1200px;
          margin: 0 auto;
        }
        .prep-eyebrow {
          letter-spacing: 1px;
          text-align: center;
          color: rgb(0, 26, 69);
          font-size: 15px;
          font-family: 'Oswald', sans-serif;
          margin-bottom: 16px;
        }
        .prep-hook {
          text-align: center;
          font-size: 40px;
          font-weight: 400;
          color: rgb(0, 26, 69);
          font-family: 'PublicSans', sans-serif;
          margin-bottom: 16px;
        }
        .prep-subtitle-intro {
          text-align: center;
          color: rgb(113, 110, 110);
          font-size: 16px;
          margin-bottom: 48px;
        }
        .prep-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
          padding: 0 20px;
        }
        .prep-div {
          text-align: left;
          border: 1px solid rgb(203, 197, 197);
          background-color: white;
          border-radius: 6px;
          padding: 20px;
        }
        .prep-title {
          font-size: 20px;
          font-weight: 600;
          color: rgb(0, 26, 69);
          margin-bottom: 12px;
        }
        .prep-subtitle {
          color: rgb(113, 110, 110);
          font-size: 16px;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .link-learn {
          color: rgb(0, 36, 93);
          text-decoration: none;
          font-size: 17px;
          font-weight: 500;
          transition: color 0.2s ease;
        }
        .link-learn:hover {
          color: rgb(251, 202, 76);
        }
        .live-alerts-section {
          padding: 60px 20px;
          background: white;
        }
        .live-alerts-container {
          max-width: 1400px;
          margin: 0 auto;
        }
        .live-alerts-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }
        .live-alerts-title {
          font-size: 32px;
          font-weight: 700;
          color: rgb(0, 26, 69);
          font-family: 'Oswald', sans-serif;
        }
        .language-toggle {
          display: flex;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          overflow: hidden;
          backdrop-filter: blur(10px);
        }
        .lang-btn {
          padding: 8px 16px;
          font-size: 12px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.8);
          background: transparent;
          border: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .lang-btn:hover {
          color: white;
          background: rgba(255, 255, 255, 0.1);
        }
        .lang-btn.active {
          background: rgb(251, 202, 76);
          color: rgb(0, 26, 69);
        }
        .incident-preview {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 16px;
        }
        .incident-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .incident-card:hover {
          background: rgba(194, 154, 41, 0.1);
          border-color: rgb(251, 202, 76);
          transform: translateX(4px);
        }
        .incident-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          font-size: 11px;
          font-weight: 600;
          color: white;
          border-radius: 6px;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .incident-info {
          flex: 1;
          min-width: 0;
        }
        .incident-title {
          font-size: 14px;
          font-weight: 600;
          color: white;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .incident-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 12px;
        }
        .incident-location {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #b8c5d6;
        }
        .incident-urgency {
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 700;
          color: white;
          text-transform: uppercase;
        }
        .incident-time {
          font-size: 12px;
          color: #8b9dc3;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .view-all {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          color: rgb(251, 202, 76);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .view-all:hover {
          gap: 12px;
        }
        .incident-skeleton {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .skeleton-item {
          height: 72px;
          background: linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 12px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .no-incidents {
          color: #8b9dc3;
          font-size: 14px;
          padding: 16px;
        }
        .home-footer {
          background: rgb(0, 26, 69);
          color: white;
          padding: 60px 20px 30px;
        }
        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
        }
        .footer-grid {
          display: grid;
          grid-template-columns: 2fr repeat(4, 1fr);
          gap: 40px;
          margin-bottom: 48px;
        }
        .footer-brand {
          max-width: 280px;
        }
        .footer-logo {
          font-size: 28px;
          font-weight: 700;
          color: rgb(251, 202, 76);
          font-family: 'Oswald', sans-serif;
          margin-bottom: 12px;
        }
        .footer-brand p {
          font-size: 14px;
          color: #8b9dc3;
          line-height: 1.6;
          margin-bottom: 8px;
        }
        .footer-tagline {
          font-size: 13px;
          color: rgb(251, 202, 76);
          font-weight: 600;
        }
        .footer-nav-group h4 {
          font-size: 13px;
          font-weight: 600,
          color: rgb(251, 202, 76);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 16px;
        }
        .footer-nav-group ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .footer-nav-group a {
          color: #b8c5d6;
          text-decoration: none;
          font-size: 14px;
          transition: color 0.2s ease;
        }
        .footer-nav-group a:hover {
          color: rgb(251, 202, 76);
        }
        .footer-bottom {
          padding-top: 32px;
          border-top: 1px solid rgba(194, 154, 41, 0.2);
          text-align: center;
        }
        .footer-bottom p {
          font-size: 13px;
          color: #8b9dc3;
        }
        .footer-partners {
          font-size: 12px;
          color: #64748b;
          margin-top: 8px;
        }
        @media (max-width: 1024px) {
          .hero-content {
            padding: 40px 40px;
          }
          .footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: 32px;
          }
          .footer-brand {
            grid-column: span 2;
            max-width: none;
          }
        }
        @media (max-width: 768px) {
          .home-hero {
            height: auto;
            min-height: 580px;
          }
          .hero-content {
            padding: 40px 20px;
          }
          .hero-main {
            align-items: center;
            text-align: center;
          }
          .hero-buttons {
            flex-direction: column;
            align-items: center;
            width: 100%;
          }
          .btn-primary,
          .btn-secondary {
            width: 100%;
            max-width: 280px;
            text-align: center;
          }
          .prep-section,
          .live-alerts-section {
            padding: 60px 16px;
          }
          .prep-grid {
            padding: 0;
          }
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .footer-brand {
            grid-column: span 1;
          }
        }
        @media (max-width: 480px) {
          .hero-title {
            font-size: 36px;
          }
          .prep-hook {
            font-size: 28px;
          }
        }
      `}</style>
    </>
  );
}