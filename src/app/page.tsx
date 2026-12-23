'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { Incident } from '@/types';
import Image from 'next/image';
import styles from './page.module.css';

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
      <header className={styles.homeHero} role="banner">
        <Image
          src="/hero_bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroBg}
          aria-hidden="true"
          quality={85}
        />
        <div className={styles.heroOverlay} aria-hidden="true" />
        <div className={styles.heroContent}>
          <div className={styles.heroMain}>
            <p className={styles.heroTop}>KNOW EARLIER. PREPARE BETTER.</p>

            <h1 className={styles.heroTitle}>
              Before the unexpected,<br />
              <span className={styles.highlight}>Be prepared.</span>
            </h1>

            <p className={styles.heroSubtitle}>
              Disasters don't wait. Neither should we. Building an AI-powered companion for awareness, early alerts, and a safer tomorrow.
            </p>

            <div className={styles.heroButtons}>
              <Link href="/map" className={styles.btnPrimary}>
                View Map →
              </Link>
              <Link href="/about" className={styles.btnSecondary}>
                Discover how it works →
              </Link>
            </div>

            <p className={styles.heroNote}>Built for Nepal. Designed around you.</p>
          </div>
        </div>
      </header>

      {/* Alert Banner - from original main.html */}
      <section className={styles.alertBanner} aria-labelledby="alert-banner-heading">
        <div className={styles.alertBannerContainer}>
          <div className={styles.alertBannerContent}>
            <svg className={styles.alertBannerIcon} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <h2 id="alert-banner-heading" className={styles.alertBannerTitle}>
              Awareness is the first step to safety.
            </h2>
            <p className={styles.alertBannerText}>Explore advisories and learn what to look out for.</p>
          </div>
          <Link href="/alerts" className={styles.alertBannerLink}>
            <span>View alert center →</span>
          </Link>
        </div>
      </section>

      <main>
        {/* Preparation Section - from original main.html */}
        <section className={styles.prepSection} aria-labelledby="prep-heading">
          <div className={styles.prepContainer}>
            <p className={styles.prepEyebrow} id="prep-heading">A LITTLE KNOWLEDGE. A LOT MORE CONFIDENCE</p>
            <h1 className={styles.prepHook}>Stay informed. Stay ready.</h1>
            <p className={styles.prepSubtitleIntro}>Check out some information about how to become prepared for Nepal's most common disasters.</p>

            <div className={styles.prepGrid}>
              <div className={styles.prepDiv}>
                <p className={styles.prepTitle}>Flood preparedness</p>
                <p className={styles.prepSubtitle}>Know your surroundings. Stay one step ahead of rising water.</p>
                <Link href="/prepare/flood" className={styles.linkLearn}>Learn how to prepare →</Link>
              </div>

              <div className={styles.prepDiv}>
                <p className={styles.prepTitle}>Earthquake readiness</p>
                <p className={styles.prepSubtitle}>Small steps today can make a big difference when the ground shakes.</p>
                <Link href="/prepare/earthquake" className={styles.linkLearn}>Learn how to prepare →</Link>
              </div>

              <div className={styles.prepDiv}>
                <p className={styles.prepTitle}>Extreme weather</p>
                <p className={styles.prepSubtitle}>Understand the signs. Make a plan before the forecast changes.</p>
                <Link href="/prepare/weather" className={styles.linkLearn}>Learn how to prepare →</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Live Alerts Preview - JEEVAN backend functionality preserved */}
        <section className={styles.liveAlertsSection} aria-labelledby="live-alerts-heading">
          <div className={styles.liveAlertsContainer}>
            <div className={styles.liveAlertsHeader}>
              <h2 id="live-alerts-heading" className={styles.liveAlertsTitle}>Latest Alerts</h2>
              <div className={styles.languageToggle} role="group" aria-label="Language">
                <button
                  className={`${styles.langBtn} ${language === 'en' ? styles.active : ''}`}
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                >
                  EN
                </button>
                <button
                  className={`${styles.langBtn} ${language === 'ne' ? styles.active : ''}`}
                  onClick={() => setLanguage('ne')}
                  aria-pressed={language === 'ne'}
                >
                  ने
                </button>
              </div>
            </div>
            <div className={styles.incidentPreview}>
              {loading ? (
                <div className={styles.incidentSkeleton}>
                  <div className={styles.skeletonItem} />
                  <div className={styles.skeletonItem} />
                  <div className={styles.skeletonItem} />
                </div>
              ) : latestIncidents.length === 0 ? (
                <p className={styles.noIncidents}>No active alerts at this time</p>
              ) : (
                <div className={styles.incidentPreview}>
                  {latestIncidents.map((incident) => {
                    const hazardColor = getHazardColor(incident.hazardCategory);
                    const urgencyColor = getUrgencyColor(incident.urgency);
                    return (
                      <Link key={incident.id} href={`/alerts/${incident.id}`} className={styles.incidentCard}>
                        <span
                          className={styles.incidentBadge}
                          style={{ backgroundColor: hazardColor } as React.CSSProperties}
                        >
                          {getHazardIcon(incident.hazardCategory)} {incident.hazardCategory.replace(/_/g, ' ')}
                        </span>
                        <div className={styles.incidentInfo}>
                          <h4 className={styles.incidentTitle}>{incident.title}</h4>
                          <div className={styles.incidentMeta}>
                            <span className={styles.incidentLocation}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                              </svg>
                              {incident.district}{incident.province && `, ${incident.province}`}
                            </span>
                            <span
                              className={styles.incidentUrgency}
                              style={{ backgroundColor: urgencyColor } as React.CSSProperties}
                            >
                              {incident.urgency}
                            </span>
                          </div>
                        </div>
                        <span className={styles.incidentTime}>{formatTimeAgo(incident.reportedAt)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
              <Link href="/alerts" className={styles.viewAll}>
                View all alerts →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.homeFooter}>
        <div className={styles.footerContainer}>
          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <div className={styles.footerLogo}>JEEVAN</div>
              <p>Nepal's First AI-Powered Disaster Intelligence Platform</p>
              <p className={styles.footerTagline}>Life</p>
            </div>
            <nav className={styles.footerNav} aria-label="Footer navigation">
              <div className={styles.footerNavGroup}>
                <h4>Platform</h4>
                <ul>
                  <li><Link href="/alerts">Alerts</Link></li>
                  <li><Link href="/map">Map</Link></li>
                  <li><Link href="/about">About</Link></li>
                  <li><Link href="/faq">FAQ</Link></li>
                </ul>
              </div>
              <div className={styles.footerNavGroup}>
                <h4>Prepare</h4>
                <ul>
                  <li><Link href="/prepare/flood">Flood Preparedness</Link></li>
                  <li><Link href="/prepare/earthquake">Earthquake Readiness</Link></li>
                  <li><Link href="/prepare/weather">Extreme Weather</Link></li>
                  <li><Link href="/alerts">Subscribe</Link></li>
                </ul>
              </div>
              <div className={styles.footerNavGroup}>
                <h4>Developers</h4>
                <ul>
                  <li><Link href="/api/docs">API Docs</Link></li>
                  <li><Link href="/webhooks">Webhooks</Link></li>
                  <li><Link href="/data">Open Data</Link></li>
                  <li><Link href="/integrations">Integrations</Link></li>
                </ul>
              </div>
              <div className={styles.footerNavGroup}>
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
          <div className={styles.footerBottom}>
            <p>© {new Date().getFullYear()} JEEVAN. All rights reserved.</p>
            <p className={styles.footerPartners}>In partnership with NDRRMA, DHM, ICIMOD, OpenStreetMap &amp; MapTiler</p>
          </div>
        </div>
      </footer>
    </>
  );
}