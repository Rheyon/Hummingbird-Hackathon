'use client';

import { clsx } from 'clsx';

const MISSION_VALUES = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </svg>
    ),
    title: 'Real-Time Intelligence',
    description: 'AI-powered analysis of multi-source data feeds delivers actionable insights within minutes of incident detection.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
    title: 'Community-Centric Design',
    description: 'Built with local stakeholders to ensure alerts, advice, and workflows serve the people who need them most.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: 'Trusted Data Integrity',
    description: 'Cryptographically verified sources and transparent AI reasoning maintain chain-of-custody for every alert.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: 'Speed to Action',
    description: 'From detection to citizen notification in under 5 minutes—because every second counts in disaster response.',
  },
] as const;

const TEAM_MEMBERS = [
  {
    name: 'Rajesh Joshi',
    role: 'Founder & Lead Engineer',
    bio: 'Full-stack developer with expertise in AI systems, geospatial data, and disaster technology. Previously built early warning systems for Himalayan communities.',
    avatar: 'RJ',
  },
  {
    name: 'Priya Sharma',
    role: 'AI & Data Science Lead',
    bio: 'ML engineer specializing in NLP for low-resource languages and multimodal hazard classification. Published researcher in disaster informatics.',
    avatar: 'PS',
  },
  {
    name: 'Amit Thapa',
    role: 'Geospatial & Platform Engineer',
    bio: 'GIS specialist with 8+ years mapping Nepal\'s hazard landscape. Architect of the NepalMap visualization engine and MapTiler integration.',
    avatar: 'AT',
  },
  {
    name: 'Sunita Gurung',
    role: 'Community Operations Lead',
    bio: 'Humanitarian coordination expert. Led community-based disaster risk reduction programs across 12 districts. Bridges tech and grassroots networks.',
    avatar: 'SG',
  },
] as const;

const PARTNERS = [
  { name: 'NDRRMA', logo: '🏛️', desc: 'National Disaster Risk Reduction & Management Authority' },
  { name: 'DHM', logo: '🌤️', desc: 'Department of Hydrology & Meteorology' },
  { name: 'ICIMOD', logo: '🏔️', desc: 'International Centre for Integrated Mountain Development' },
  { name: 'OpenStreetMap', logo: '🗺️', desc: 'Community mapping foundation' },
  { name: 'MapTiler', logo: '🎨', desc: 'Vector tile mapping platform' },
  { name: 'Supabase', logo: '🗄️', desc: 'PostgreSQL backend platform' },
] as const;

export function AboutContent() {
  return (
    <>
      <section className="about-hero">
        <div className="hero-content">
          <p className="hero-eyebrow">KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className="hero-title">About <span>JEEVAN</span></h1>
          <p className="hero-tagline">
            JEEVAN (जीवन) means <strong>"life"</strong> in Nepali. We are Nepal\'s first AI-powered disaster intelligence platform,
            transforming multi-source hazard data into actionable intelligence for communities, responders, and decision-makers.
          </p>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <span className="stat-value">50+</span>
            <span className="stat-label">Hazard Types Monitored</span>
          </div>
          <div className="stat">
            <span className="stat-value">77</span>
            <span className="stat-label">Districts Covered</span>
          </div>
          <div className="stat">
            <span className="stat-value">&lt; 5min</span>
            <span className="stat-label">Detection to Alert</span>
          </div>
          <div className="stat">
            <span className="stat-value">99.2%</span>
            <span className="stat-label">Uptime SLA</span>
          </div>
        </div>
      </section>

      <section className="mission-section">
        <div className="section-header">
          <h2 className="section-title">Our <span>Mission</span></h2>
          <p className="section-subtitle">Every feature we build serves one purpose: giving people the time they need to stay safe.</p>
        </div>
        <div className="mission-grid">
          {MISSION_VALUES.map((value, i) => (
            <article key={value.title} className="mission-card">
              <div className="mission-icon">{value.icon}</div>
              <h3 className="mission-title">{value.title}</h3>
              <p className="mission-description">{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="team-section">
        <div className="section-header">
          <h2 className="section-title">The <span>Team</span></h2>
          <p className="section-subtitle">A multidisciplinary group united by a shared commitment to protecting lives in the Himalayas.</p>
        </div>
        <div className="team-grid">
          {TEAM_MEMBERS.map((member) => (
            <article key={member.name} className="team-card">
              <div className="team-avatar">{member.avatar}</div>
              <h3 className="team-name">{member.name}</h3>
              <p className="team-role">{member.role}</p>
              <p className="team-bio">{member.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="partners-section">
        <div className="section-header">
          <h2 className="section-title">Trusted by <span>Partners</span></h2>
          <p className="section-subtitle">We collaborate with government agencies, research institutes, and open-source communities.</p>
        </div>
        <div className="partners-grid">
          {PARTNERS.map((partner) => (
            <div key={partner.name} className="partner-card">
              <span className="partner-logo" aria-hidden="true">{partner.logo}</span>
              <div className="partner-info">
                <span className="partner-name">{partner.name}</span>
                <span className="partner-desc">{partner.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="tech-section">
        <div className="section-header">
          <h2 className="section-title">Built on <span>Open Standards</span></h2>
          <p className="section-subtitle">Transparency and interoperability are core to our architecture.</p>
        </div>
        <div className="tech-grid">
          <div className="tech-item">
            <h3>CAP & EDXL</h3>
            <p>Common Alerting Protocol & Emergency Data Exchange Language for interoperable alerts.</p>
          </div>
          <div className="tech-item">
            <h3>OGC Standards</h3>
            <p>WMS, WMTS, WFS, and GeoJSON for geospatial data sharing and visualization.</p>
          </div>
          <div className="tech-item">
            <h3>Open Data</h3>
            <p>All hazard data published under open licenses. API access for researchers and developers.</p>
          </div>
          <div className="tech-item">
            <h3>Multilingual</h3>
            <p>Full English and Nepali support. Designed for localization to other regional languages.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Build Resilience Together?</h2>
          <p>Whether you\'re a government agency, NGO, researcher, or community leader—let\'s explore how JEEVAN can support your mission.</p>
          <div className="cta-actions">
            <a href="/alerts" className="btn btn-primary">View Live Alerts</a>
            <a href="/map" className="btn btn-secondary">Explore the Map</a>
          </div>
        </div>
      </section>

      <style jsx>{`
        .about-hero {
          position: relative;
          padding: 80px 20px;
          background: linear-gradient(135deg, #0f1a2e 0%, #1a2a4a 100%);
          color: white;
          overflow: hidden;
        }
        .about-hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: url('/hero_bg.jpg');
          background-size: cover;
          background-position: center;
          opacity: 0.15;
          z-index: 0;
        }
        .hero-content {
          position: relative;
          z-index: 1;
          max-width: 800px;
          margin: 0 auto 60px;
          text-align: center;
        }
        .hero-eyebrow {
          color: #c29a29;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 3px;
          margin-bottom: 16px;
          text-transform: uppercase;
        }
        .hero-title {
          font-size: clamp(36px, 5vw, 56px);
          font-weight: 700;
          line-height: 1.15;
          margin-bottom: 20px;
          font-family: 'Oswald', sans-serif;
        }
        .hero-title span {
          color: #c29a29;
        }
        .hero-tagline {
          font-size: clamp(16px, 2vw, 18px);
          line-height: 1.7;
          color: #b8c5d6;
          max-width: 680px;
          margin: 0 auto;
        }
        .hero-stats {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
          max-width: 900px;
          margin: 0 auto;
          padding-top: 40px;
          border-top: 1px solid rgba(194, 154, 41, 0.3);
        }
        .stat {
          text-align: center;
        }
        .stat-value {
          display: block;
          font-size: clamp(28px, 4vw, 40px);
          font-weight: 700;
          color: #c29a29;
          font-family: 'Oswald', sans-serif;
          line-height: 1.2;
        }
        .stat-label {
          display: block;
          font-size: 13px;
          color: #8b9dc3;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-top: 6px;
        }
        .mission-section,
        .team-section,
        .partners-section,
        .tech-section {
          padding: 80px 20px;
          max-width: 1200px;
          margin: 0 auto;
        }
        .section-header {
          text-align: center;
          margin-bottom: 56px;
        }
        .section-title {
          font-size: clamp(28px, 4vw, 40px);
          font-weight: 700;
          color: #102b50;
          margin-bottom: 12px;
          font-family: 'Oswald', sans-serif;
        }
        .section-title span {
          color: #c29a29;
        }
        .section-subtitle {
          font-size: 16px;
          color: #64748b;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .mission-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 24px;
        }
        .mission-card {
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 16px;
          padding: 32px;
          transition: all 0.3s ease;
        }
        .mission-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(16, 43, 80, 0.1);
          border-color: #c29a29;
        }
        .mission-icon {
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
        .mission-title {
          font-size: 18px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 12px;
        }
        .mission-description {
          font-size: 14px;
          color: #64748b;
          line-height: 1.7;
        }
        .team-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
        }
        .team-card {
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 16px;
          padding: 32px;
          text-align: center;
          transition: all 0.3s ease;
        }
        .team-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(16, 43, 80, 0.1);
          border-color: #c29a29;
        }
        .team-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #102b50 0%, #c29a29 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: 700;
          margin: 0 auto 16px;
        }
        .team-name {
          font-size: 18px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 4px;
        }
        .team-role {
          font-size: 13px;
          color: #c29a29;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
        }
        .team-bio {
          font-size: 14px;
          color: #64748b;
          line-height: 1.6;
        }
        .partners-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 16px;
        }
        .partner-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 12px;
          transition: all 0.2s ease;
        }
        .partner-card:hover {
          border-color: #c29a29;
          box-shadow: 0 8px 24px rgba(16, 43, 80, 0.08);
        }
        .partner-logo {
          font-size: 28px;
        }
        .partner-info {
          display: flex;
          flex-direction: column;
        }
        .partner-name {
          font-size: 14px;
          font-weight: 600;
          color: #102b50;
        }
        .partner-desc {
          font-size: 12px;
          color: #9aa8b7;
        }
        .tech-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
        }
        .tech-item {
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 16px;
          padding: 28px;
        }
        .tech-item h3 {
          font-size: 16px;
          font-weight: 600;
          color: #102b50;
          margin-bottom: 10px;
        }
        .tech-item p {
          font-size: 14px;
          color: #64748b;
          line-height: 1.6;
        }
        .cta-section {
          padding: 80px 20px;
          background: linear-gradient(135deg, #0f1a2e 0%, #1a2a4a 100%);
          color: white;
          text-align: center;
        }
        .cta-content {
          max-width: 640px;
          margin: 0 auto;
        }
        .cta-content h2 {
          font-size: clamp(28px, 4vw, 36px);
          font-weight: 700;
          margin-bottom: 16px;
          font-family: 'Oswald', sans-serif;
        }
        .cta-content p {
          font-size: 16px;
          color: #b8c5d6;
          margin-bottom: 28px;
          line-height: 1.6;
        }
        .cta-actions {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 14px 28px;
          font-size: 14px;
          font-weight: 600;
          border-radius: 10px;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-primary {
          background: #c29a29;
          color: #102b50;
        }
        .btn-primary:hover {
          background: #d4ac3a;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(194, 154, 41, 0.4);
        }
        .btn-secondary {
          background: transparent;
          color: white;
          border: 2px solid rgba(194, 154, 41, 0.5);
        }
        .btn-secondary:hover {
          background: rgba(194, 154, 41, 0.1);
          border-color: #c29a29;
        }
        @media (max-width: 768px) {
          .hero-stats {
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;
          }
          .about-hero,
          .mission-section,
          .team-section,
          .partners-section,
          .tech-section {
            padding: 60px 16px;
          }
        }
        @media (max-width: 480px) {
          .hero-stats {
            grid-template-columns: 1fr 1fr;
          }
          .team-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}