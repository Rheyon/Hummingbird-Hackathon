'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Incident } from '@/types';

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

const PREP_CARDS = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M2 12h20" />
      </svg>
    ),
    title: 'Family Emergency Plan',
    description: 'Create and practice a household emergency plan with meeting points, contacts, and evacuation routes for each hazard type.',
    action: 'Build Plan',
    href: '/prepare/plan',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M12 17v-5M9 7h6" />
      </svg>
    ),
    title: 'Emergency Go-Bag',
    description: 'Assemble a portable kit with water, food, medicine, documents, flashlight, and supplies to last 72 hours for each family member.',
    action: 'Checklist',
    href: '/prepare/gobag',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </svg>
    ),
    title: 'Alert Subscriptions',
    description: 'Configure SMS, push, and email alerts for your districts and hazard types. Works on basic phones without internet.',
    action: 'Subscribe',
    href: '/alerts',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    title: 'Community Networks',
    description: 'Connect with local ward committees, Red Cross volunteers, and neighborhood response teams for coordinated action.',
    action: 'Join',
    href: '/community',
  },
] as const;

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
      <header className="home-hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero-content">
          <nav className="hero-nav" aria-label="Quick navigation">
            <Link href="/map" className="nav-link-map">
              <span>{language === 'ne' ? 'नक्शा हेर्नुहोस्' : 'View Map'}</span>
            </Link>
            <Link href="/about" className="nav-link">
              <span>{language === 'ne' ? 'हाम्रो बारेमा' : 'About'}</span>
            </Link>
          </nav>

          <div className="hero-main">
            <h1 className="hero-title">
              {language === 'ne'
                ? 'अप्रत्याशित पहिले,<br /><span class="highlight">तयार रहनुहोस्।</span>'
                : 'Before the unexpected,<br /><span class="highlight">Be prepared.</span>'}
            </h1>
            <p className="hero-tagline">
              {language === 'ne'
                ? 'नेपालको AI-संचालित आपदा खुफिया प्लेटफर्म।'
                : "Nepal's AI-powered disaster intelligence platform."}
            </p>
            <div className="hero-actions">
              <Link href="/map" className="btn btn-primary">
                <span>{language === 'ne' ? 'नक्शा हेर्नुहोस् →' : 'View Map →'}</span>
              </Link>
              <Link href="/about" className="btn btn-secondary">
                <span>{language === 'ne' ? 'कार्य गर्ने तरिका बुझ्नुहोस् →' : 'Discover how it works →'}</span>
              </Link>
            </div>
            <p className="hero-note">
              {language === 'ne' ? 'नेपालका लागि बनाइएको। तपाईंका लागि डिजाइन गरिएको।' : 'Built for Nepal. Designed around you.'}
            </p>
          </div>
        </div>

        <div className="hero-bottom" aria-label="Latest alerts preview">
          <div className="bottom-content">
            <div className="bottom-left">
              <span className="bottom-label">{language === 'ne' ? 'हालका चेतावनीहरू' : 'Latest Alerts'}</span>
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
            <div className="bottom-right">
              {loading ? (
                <div className="incident-skeleton">
                  <div className="skeleton-item" />
                  <div className="skeleton-item" />
                  <div className="skeleton-item" />
                </div>
              ) : latestIncidents.length === 0 ? (
                <p className="no-incidents">{language === 'ne' ? 'हाल कुनै चेतावनी छैन' : 'No active alerts at this time'}</p>
              ) : (
                <div className="incident-preview">
                  {latestIncidents.map((incident) => (
                    <Link key={incident.id} href={`/alerts/${incident.id}`} className="incident-card">
                      <span
                        className="incident-badge"
                        style={{ backgroundColor: getHazardColor(incident.hazardCategory) }}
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
                            style={{ backgroundColor: getUrgencyColor(incident.urgency) }}
                          >
                            {incident.urgency}
                          </span>
                        </div>
                      </div>
                      <span className="incident-time">{formatTimeAgo(incident.reportedAt)}</span>
                    </Link>
                  ))}
                </div>
              )}
              <Link href="/alerts" className="view-all">
                {language === 'ne' ? 'सबै चेतावनीहरू हेर्नुहोस् →' : 'View all alerts →'}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="prep-section" aria-labelledby="prep-heading">
          <div className="prep-container">
            <header className="prep-header">
              <h2 id="prep-heading" className="prep-title">
                {language === 'ne' ? 'तयारी गर्नुहोस्। सुरक्षित रहनुहोस्।' : 'Prepare. Stay Safe.'}
              </h2>
              <p className="prep-subtitle">
                {language === 'ne'
                  ? 'आफ्नो परिवार र समुदायलाई आपदाबाट बचाउन आवश्यक चार चरणहरू'
                  : 'Four essential steps to protect your family and community from disasters'}
              </p>
            </header>
            <div className="prep-grid">
              {PREP_CARDS.map((card, index) => (
                <article key={card.title} className="prep-card">
                  <div className="prep-icon">{card.icon}</div>
                  <h3 className="prep-card-title">{card.title}</h3>
                  <p className="prep-card-description">{card.description}</p>
                  <Link href={card.href} className="prep-action">
                    <span>{card.action}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="features-section" aria-labelledby="features-heading">
          <div className="features-container">
            <header className="features-header">
              <h2 id="features-heading" className="features-title">
                {language === 'ne' ? 'JEEVAN को विशेषताहरू' : 'Why JEEVAN?'}
              </h2>
              <p className="features-subtitle">
                {language === 'ne'
                  ? 'हामीले जीवन बचाउन र प्रतिरोधक क्षमता निर्माण गर्न बनाएका शक्तिशाली उपकरणहरू'
                  : 'Powerful tools built to save lives and build resilience'}
              </p>
            </header>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                    <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                  </svg>
                </div>
                <h3>{language === 'ne' ? 'रियल-टाइम खुफिया' : 'Real-Time Intelligence'}</h3>
                <p>
                  {language === 'ne'
                    ? 'AI-संचालित बहु-स्रोत विश्लेषणले घटनाको पत्ता लगाउनका ५ मिनेट भित्र कार्ययोग्य अन्तर्दृष्टि प्रदान गर्दछ।'
                    : 'AI-powered multi-source analysis delivers actionable insights within 5 minutes of incident detection.'}
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <h3>{language === 'ne' ? 'समुदाय-केन्द्रित' : 'Community-Centric'}</h3>
                <p>
                  {language === 'ne'
                    ? 'स्थानीय हितधारकहरूसँग बनाएको, अलर्ट, सल्लाह, र कार्यप्रवाहहरूले उनीहरूलाई सेवागर्दछ जसको सबैभन्दा बढी आवश्यकता छ।'
                    : 'Built with local stakeholders—alerts, advice, and workflows serve those who need them most.'}
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <h3>{language === 'ne' ? 'भरपर्दो डेटा अखण्डता' : 'Trusted Data Integrity'}</h3>
                <p>
                  {language === 'ne'
                    ? 'क्रिप्टोग्राफिक रूपमा प्रमाणित स्रोतहरू र पारदर्शी AI तर्कहरू हरेक अलर्टका लागि कस्टडी-चेन कायम राख्छ।'
                    : 'Cryptographically verified sources and transparent AI reasoning maintain chain-of-custody for every alert.'}
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                </div>
                <h3>{language === 'ne' ? 'कार्यमा गति' : 'Speed to Action'}</h3>
                <p>
                  {language === 'ne'
                    ? 'पत्ता लगाउनबाट नागरिक सूचनासम्म ५ मिनेट भन्दा कम—किनभने हरेक सेकेन्ड आपदा प्रतिक्रियामा गिन्तीमा पर्छ।'
                    : 'From detection to citizen notification in under 5 minutes—because every second counts.'}
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </div>
                <h3>{language === 'ne' ? 'बहु-च्यानल सूचना' : 'Multi-Channel Alerts'}</h3>
                <p>
                  {language === 'ne'
                    ? 'SMS, पुश, ईमेल, वेबहुक, र API पहुँच। आधारभूत फोनहरूमा पनि इन्टरनेट बिना कार्य गर्दछ।'
                    : 'SMS, push, email, webhooks, and API access. Works on basic phones without internet.'}
                </p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                    <line x1="9" y1="3" x2="9" y2="21" />
                    <line x1="15" y1="6" x2="15" y2="18" />
                  </svg>
                </div>
                <h3>{language === 'ne' ? 'अन्तरक्रियात्मक नक्शा' : 'Interactive Map'}</h3>
                <p>
                  {language === 'ne'
                    ? 'भेक्टर टाइलहरू, ३-डी टेरेन, र स्तर नियन्त्रणसहित नेपालका ७७ जिल्लाहरूमा जोखिम भिज्युअलाइज गर्नुहोस्।'
                    : 'Visualize hazards across all 77 districts with vector tiles, 3D terrain, and layer controls.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-section" aria-labelledby="cta-heading">
          <div className="cta-container">
            <h2 id="cta-heading" className="cta-title">
              {language === 'ne' ? 'प्रतिरोधक क्षमता निर्माण गर्न तयार छौ?' : 'Ready to Build Resilience?'}
            </h2>
            <p className="cta-description">
              {language === 'ne'
                ? 'चाहे तपाईं सरकारी निकाय, NGO, शोधकर्ता, वा समुदायका नेता हुनुहुन्छ—JEEVAN कसरी तपाईंको मिशनका लागि सहयोग गर्न सक्छ भन्ने खोजी गर्नुहोस्।'
                : "Whether you're a government agency, NGO, researcher, or community leader—explore how JEEVAN can support your mission."}
            </p>
            <div className="cta-actions">
              <Link href="/alerts" className="btn btn-primary">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <span>{language === 'ne' ? 'चेतावनीहरू हेर्नुहोस्' : 'View Live Alerts'}</span>
              </Link>
              <Link href="/map" className="btn btn-secondary">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                  <line x1="9" y1="3" x2="9" y2="21" />
                  <line x1="15" y1="6" x2="15" y2="18" />
                </svg>
                <span>{language === 'ne' ? 'नक्शा हेर्नुहोस्' : 'View Map'}</span>
              </Link>
              <Link href="/about" className="btn btn-outline">
                <span>{language === 'ne' ? 'हाम्रो बारेमा जान्नुहोस्' : 'Learn More'}</span>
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
              <p>{language === 'ne' ? 'नेपालको पहिलो AI-संचालित आपदा खुफिया प्लेटफर्म' : "Nepal's First AI-Powered Disaster Intelligence Platform"}</p>
              <p className="footer-tagline">{language === 'ne' ? 'जीवन' : 'Life'}</p>
            </div>
            <nav className="footer-nav" aria-label="Footer navigation">
              <div className="footer-nav-group">
                <h4>Platform</h4>
                <ul>
                  <li><Link href="/alerts">{language === 'ne' ? 'चेतावनीहरू' : 'Alerts'}</Link></li>
                  <li><Link href="/map">{language === 'ne' ? 'नक्शा' : 'Map'}</Link></li>
                  <li><Link href="/about">{language === 'ne' ? 'हाम्रो बारेमा' : 'About'}</Link></li>
                  <li><Link href="/faq">{language === 'ne' ? 'प्रश्नोत्तर' : 'FAQ'}</Link></li>
                </ul>
              </div>
              <div className="footer-nav-group">
                <h4>Prepare</h4>
                <ul>
                  <li><Link href="/prepare/plan">{language === 'ne' ? 'आपातकालीन योजना' : 'Emergency Plan'}</Link></li>
                  <li><Link href="/prepare/gobag">{language === 'ne' ? 'गो-ब्याग चेकलिस्ट' : 'Go-Bag Checklist'}</Link></li>
                  <li><Link href="/alerts">{language === 'ne' ? 'सदस्यता लिनुहोस्' : 'Subscribe'}</Link></li>
                  <li><Link href="/community">{language === 'ne' ? 'समुदाय सञ्जाल' : 'Community Network'}</Link></li>
                </ul>
              </div>
              <div className="footer-nav-group">
                <h4>Developers</h4>
                <ul>
                  <li><Link href="/api/docs">{language === 'ne' ? 'API दस्तावेज' : 'API Docs'}</Link></li>
                  <li><Link href="/webhooks">{language === 'ne' ? 'वेबहुकहरू' : 'Webhooks'}</Link></li>
                  <li><Link href="/data">{language === 'ne' ? 'खुला डेटा' : 'Open Data'}</Link></li>
                  <li><Link href="/integrations">{language === 'ne' ? 'एकीकरणहरू' : 'Integrations'}</Link></li>
                </ul>
              </div>
              <div className="footer-nav-group">
                <h4>Legal</h4>
                <ul>
                  <li><Link href="/privacy">{language === 'ne' ? 'गोपनीयता नीति' : 'Privacy Policy'}</Link></li>
                  <li><Link href="/terms">{language === 'ne' ? 'सेवा सर्तहरू' : 'Terms of Service'}</Link></li>
                  <li><Link href="/accessibility">{language === 'ne' ? 'पहुँचयोग्यता' : 'Accessibility'}</Link></li>
                  <li><Link href="/cookies">{language === 'ne' ? 'कुकी नीति' : 'Cookie Policy'}</Link></li>
                </ul>
              </div>
            </nav>
          </div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} JEEVAN. {language === 'ne' ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}</p>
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
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          color: white;
          overflow: hidden;
        }
        .hero-bg {
          position: absolute;
          inset: 0;
          background-image: url('/hero_bg.jpg');
          background-size: cover;
          background-position: center;
          z-index: 0;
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
          padding: 24px 20px;
          width: 100%;
        }
        .hero-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
          padding-top: 8px;
        }
        .nav-link-map {
          color: rgba(255, 255, 255, 0.9);
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
          padding: 8px 0;
          transition: color 0.2s ease;
        }
        .nav-link-map:hover {
          color: #c29a29;
        }
        .nav-link {
          color: rgba(255, 255, 255, 0.8);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          padding: 8px 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
        .nav-link:hover {
          color: white;
          background: rgba(194, 154, 41, 0.2);
        }
        .hero-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 40px 0;
        }
        .hero-title {
          font-size: clamp(36px, 5.5vw, 64px);
          font-weight: 700;
          line-height: 1.15;
          margin-bottom: 20px;
          font-family: 'Oswald', sans-serif;
          max-width: 900px;
        }
        .hero-title .highlight {
          color: #c29a29;
        }
        .hero-tagline {
          font-size: clamp(16px, 2vw, 20px);
          line-height: 1.7;
          color: #b8c5d6;
          max-width: 720px;
          margin: 0 auto 32px;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 16px 32px;
          font-size: 15px;
          font-weight: 600;
          border-radius: 10px;
          text-decoration: none;
          transition: all 0.2s ease;
          border: none;
          cursor: pointer;
        }
        .btn-primary {
          background: #c29a29;
          color: #102b50;
        }
        .btn-primary:hover {
          background: #d4ac3a;
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(194, 154, 41, 0.4);
        }
        .btn-secondary {
          background: transparent;
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.5);
        }
        .btn-secondary:hover {
          background: rgba(194, 154, 41, 0.1);
          border-color: #c29a29;
          transform: translateY(-2px);
        }
        .btn-outline {
          background: transparent;
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.5);
        }
        .btn-outline:hover {
          background: rgba(194, 154, 41, 0.1);
          border-color: #c29a29;
        }
        .hero-note {
          font-size: 14px;
          color: #8b9dc3;
          font-style: italic;
        }
        .hero-bottom {
          position: relative;
          z-index: 2;
          margin-top: auto;
          padding: 24px 20px 40px;
        }
        .bottom-content {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 32px;
          flex-wrap: wrap;
        }
        .bottom-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .bottom-label {
          font-size: 13px;
          font-weight: 600;
          color: #c29a29;
          text-transform: uppercase;
          letter-spacing: 1px;
          white-space: nowrap;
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
          background: #c29a29;
          color: #102b50;
        }
        .bottom-right {
          flex: 1;
          min-width: 320px;
          max-width: 800px;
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
          border-color: #c29a29;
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
          color: #c29a29;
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
        .prep-section {
          padding: 80px 20px;
          background: #f8fafc;
        }
        .prep-container {
          max-width: 1200px;
          margin: 0 auto;
        }
        .prep-header {
          text-align: center;
          margin-bottom: 56px;
        }
        .prep-title {
          font-size: clamp(28px, 4vw, 40px);
          font-weight: 700;
          color: #102b50;
          margin-bottom: 12px;
          font-family: 'Oswald', sans-serif;
        }
        .prep-subtitle {
          font-size: 16px;
          color: #64748b;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .prep-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 24px;
        }
        .prep-card {
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 16px;
          padding: 32px;
          text-align: center;
          transition: all 0.3s ease;
        }
        .prep-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(16, 43, 80, 0.1);
          border-color: #c29a29;
        }
        .prep-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          background: #eef3f8;
          border-radius: 16px;
          color: #102b50;
          margin-bottom: 20px;
        }
        .prep-card-title {
          font-size: 18px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 12px;
        }
        .prep-card-description {
          font-size: 14px;
          color: #64748b;
          line-height: 1.7;
          margin-bottom: 20px;
        }
        .prep-action {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #c29a29;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .prep-action:hover {
          gap: 12px;
        }
        .features-section {
          padding: 80px 20px;
          background: white;
        }
        .features-container {
          max-width: 1200px;
          margin: 0 auto;
        }
        .features-header {
          text-align: center;
          margin-bottom: 56px;
        }
        .features-title {
          font-size: clamp(28px, 4vw, 40px);
          font-weight: 700;
          color: #102b50;
          margin-bottom: 12px;
          font-family: 'Oswald', sans-serif;
        }
        .features-subtitle {
          font-size: 16px;
          color: #64748b;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 24px;
        }
        .feature-card {
          background: #f8fafc;
          border: 1px solid #e4eaf1;
          border-radius: 16px;
          padding: 32px;
          transition: all 0.3s ease;
        }
        .feature-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(16, 43, 80, 0.1);
          border-color: #c29a29;
        }
        .feature-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          background: #eef3f8;
          border-radius: 12px;
          color: #102b50;
          margin-bottom: 20px;
        }
        .feature-card h3 {
          font-size: 18px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 12px;
        }
        .feature-card p {
          font-size: 14px;
          color: #64748b;
          line-height: 1.7;
        }
        .cta-section {
          padding: 80px 20px;
          background: linear-gradient(135deg, #0f1a2e 0%, #1a2a4a 100%);
          color: white;
          text-align: center;
        }
        .cta-container {
          max-width: 700px;
          margin: 0 auto;
        }
        .cta-title {
          font-size: clamp(28px, 4vw, 40px);
          font-weight: 700;
          margin-bottom: 16px;
          font-family: 'Oswald', sans-serif;
        }
        .cta-description {
          font-size: 16px;
          color: #b8c5d6;
          margin-bottom: 32px;
          line-height: 1.6;
        }
        .cta-actions {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .home-footer {
          background: #0a1424;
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
          color: #c29a29;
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
          color: #c29a29;
          font-weight: 600;
        }
        .footer-nav-group h4 {
          font-size: 13px;
          font-weight: 600;
          color: #c29a29;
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
          color: #c29a29;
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
          .hero-nav {
            gap: 16px;
          }
          .nav-link span {
            display: none;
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
            min-height: auto;
          }
          .hero-content {
            padding: 16px;
          }
          .hero-main {
            padding: 24px 0;
          }
          .bottom-content {
            flex-direction: column;
            align-items: stretch;
          }
          .bottom-left {
            justify-content: space-between;
          }
          .prep-section,
          .features-section,
          .cta-section {
            padding: 60px 16px;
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
          .hero-actions {
            flex-direction: column;
            align-items: center;
          }
          .btn {
            width: 100%;
            max-width: 280px;
          }
          .cta-actions {
            flex-direction: column;
            align-items: center;
          }
        }
      `}</style>
    </>
  );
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

function getUrgencyColor(urgency: string): string {
  const colors: Record<string, string> = {
    CRITICAL: '#DC2626',
    HIGH: '#EA580C',
    MEDIUM: '#CA8A04',
    LOW: '#16A34A',
  };
  return colors[urgency] || '#6B7280';
}

function clsx(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}