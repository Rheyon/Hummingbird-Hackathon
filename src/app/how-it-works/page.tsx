'use client';

import styles from './HowItWorksContent.module.css';

const STEPS = [
  {
    number: '01',
    title: 'Report an Incident',
    description: 'Anyone can submit a disaster report through the web interface. Provide location, hazard type, severity, and optional photos or descriptions. Reports are geotagged and timestamped automatically.',
    icon: '📍',
  },
  {
    number: '02',
    title: 'AI Classification & Verification',
    description: 'Submitted reports are processed by our classification pipeline. The system extracts hazard category, urgency, and location data. Community verifiers and automated checks validate reports before they go live.',
    icon: '🤖',
  },
  {
    number: '03',
    title: 'Live Alerts & Notifications',
    description: 'Verified incidents appear in the Alerts Center immediately. Filter by hazard type, search by location, or switch languages. Critical alerts are highlighted for quick recognition.',
    icon: '🔔',
  },
  {
    number: '04',
    title: 'Interactive Disaster Map',
    description: 'View all active incidents on the Nepal map. Clustered markers show incident density. Click any marker for details: hazard type, urgency, status, location, and reported time.',
    icon: '🗺️',
  },
  {
    number: '05',
    title: 'Preparedness Resources',
    description: 'Access step-by-step guides for flood preparedness, earthquake readiness, and extreme weather planning. Learn evacuation routes, emergency kit essentials, and early warning signs.',
    icon: '📚',
  },
  {
    number: '06',
    title: 'Community Verification',
    description: 'Registered users can verify nearby reports, adding credibility. Verified reports gain higher visibility. The system tracks verification history to build trusted contributor networks.',
    icon: '✅',
  },
] as const;

export default function HowItWorksPage() {
  return (
    <>
      <div className={styles.container}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <p className={styles.heroEyebrow}>HOW IT WORKS</p>
            <h1 className={styles.heroTitle}>
              From report to <span className={styles.heroTitleSpan}>response</span>
            </h1>
            <p className={styles.heroSubtitle}>
              JEEVAN connects citizens, technology, and emergency systems in a clear workflow — so every report moves from submission to action without delay.
            </p>
          </div>
        </section>

        {/* Steps Section */}
        <section className={styles.stepsSection} aria-labelledby="steps-heading">
          <div className={styles.stepsContainer}>
            <h2 id="steps-heading" className={styles.sectionTitle}>
              The <span className={styles.sectionTitleSpan}>Workflow</span>
            </h2>
            <p className={styles.sectionSubtitle}>
              Six steps. One goal: faster, smarter disaster response for Nepal.
            </p>

            <div className={styles.stepsGrid}>
              {STEPS.map((step) => (
                <article key={step.number} className={styles.stepCard}>
                  <div className={styles.stepNumber}>{step.number}</div>
                  <div className={styles.stepIcon}>{step.icon}</div>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDescription}>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Key Features Section */}
        <section className={styles.featuresSection} aria-labelledby="features-heading">
          <div className={styles.featuresContainer}>
            <h2 id="features-heading" className={styles.sectionTitle}>
              Key <span className={styles.sectionTitleSpan}>Capabilities</span>
            </h2>
            <div className={styles.featuresGrid}>
              <div className={styles.featureCard}>
                <div className={styles.featureIcon}>🌐</div>
                <h3 className={styles.featureTitle}>Bilingual Interface</h3>
                <p className={styles.featureDescription}>Full English and Nepali (नेपाली) support with Devanagari font rendering.</p>
              </div>
              <div className={styles.featureCard}>
                <div className={styles.featureIcon}>⚡</div>
                <h3 className={styles.featureTitle}>Real-Time Updates</h3>
                <p className={styles.featureDescription}>Live incident feed with automatic refresh. No manual polling needed.</p>
              </div>
              <div className={styles.featureCard}>
                <div className={styles.featureIcon}>🔐</div>
                <h3 className={styles.featureTitle}>Verified Data</h3>
                <p className={styles.featureDescription}>Community verification + AI classification ensures reliable, actionable alerts.</p>
              </div>
              <div className={styles.featureCard}>
                <div className={styles.featureIcon}>📱</div>
                <h3 className={styles.featureTitle}>Mobile Responsive</h3>
                <p className={styles.featureDescription}>Works seamlessly on phones, tablets, and desktop — critical for field use.</p>
              </div>
              <div className={styles.featureCard}>
                <div className={styles.featureIcon}>🏔️</div>
                <h3 className={styles.featureTitle}>Nepal-Specific Hazards</h3>
                <p className={styles.featureDescription}>BIPAD 20 hazard categories tailored to Nepal's disaster profile.</p>
              </div>
              <div className={styles.featureCard}>
                <div className={styles.featureIcon}>🔌</div>
                <h3 className={styles.featureTitle}>Open API & Webhooks</h3>
                <p className={styles.featureDescription}>Integrate JEEVAN data into your own dashboards, alert systems, or workflows.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className={styles.ctaSection}>
          <div className={styles.ctaContainer}>
            <h2 className={styles.ctaTitle}>Ready to <span className={styles.ctaTitleSpan}>explore?</span></h2>
            <p className={styles.ctaDescription}>
              See live alerts, browse the disaster map, or learn how to prepare for Nepal's most common hazards.
            </p>
            <div className={styles.ctaButtons}>
              <a href="/alerts" className={styles.ctaPrimary}>View Alerts Center</a>
              <a href="/map" className={styles.ctaSecondary}>Explore the Map</a>
            </div>
          </div>
        </section>
      </div>

      <footer className={styles.footer}>
        © 2026 JEEVAN | Built for Nepal. Designed around you.
      </footer>

      <style jsx>{`
        .container {
          min-height: 100vh;
        }
        .hero {
          min-height: 380px;
          position: relative;
          display: flex;
          align-items: center;
          padding: 70px 7%;
          overflow: hidden;
          background:
            linear-gradient(90deg,
            rgba(10, 28, 51, 0.94),
            rgba(13, 40, 68, 0.72),
            rgba(13, 40, 68, 0.35)),
            url("https://images.unsplash.com/photo-1551288049-bebda4e38f71")
            center 48% / cover no-repeat;
        }
        .heroContent {
          position: relative;
          z-index: 2;
          max-width: 750px;
          color: white;
        }
        .heroEyebrow {
          color: #ffd45a;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 2px;
          margin-bottom: 20px;
          font-family: 'Oswald', sans-serif;
        }
        .heroTitle {
          font-size: clamp(38px, 5vw, 65px);
          line-height: 1.2;
          margin-bottom: 20px;
          font-family: 'Oswald', sans-serif;
          font-weight: 700;
        }
        .heroTitleSpan {
          color: #ffd45a;
        }
        .heroSubtitle {
          font-size: 15px;
          line-height: 1.9;
          color: #e0e7f0;
          max-width: 650px;
        }
        .stepsSection {
          padding: 90px 7%;
          background: #f8fafc;
        }
        .stepsContainer {
          max-width: 1250px;
          margin: 0 auto;
          text-align: center;
        }
        .sectionTitle {
          font-size: 38px;
          color: #102b50;
          margin-bottom: 16px;
          font-family: 'Oswald', sans-serif;
          font-weight: 700;
        }
        .sectionTitleSpan {
          color: #c29a29;
        }
        .sectionSubtitle {
          color: #718096;
          font-size: 15px;
          margin-bottom: 55px;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
          line-height: 1.8;
        }
        .stepsGrid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          text-align: left;
        }
        .stepCard {
          background: white;
          padding: 32px 28px;
          border-radius: 14px;
          border: 1px solid #e8edf3;
          transition: all 0.35s ease;
          position: relative;
        }
        .stepCard:hover {
          transform: translateY(-8px);
          box-shadow: 0 15px 35px rgba(16, 43, 80, 0.1);
          border-color: #ffd45a;
        }
        .stepNumber {
          font-size: 12px;
          font-weight: 700;
          color: #c29a29;
          letter-spacing: 2px;
          margin-bottom: 16px;
          font-family: 'Oswald', sans-serif;
        }
        .stepIcon {
          font-size: 28px;
          margin-bottom: 16px;
        }
        .stepTitle {
          font-size: 18px;
          color: #102b50;
          margin-bottom: 12px;
          font-weight: 600;
          font-family: 'PublicSans', sans-serif;
        }
        .stepDescription {
          font-size: 13px;
          color: #64748b;
          line-height: 1.8;
        }
        .featuresSection {
          padding: 90px 7%;
          background: white;
        }
        .featuresContainer {
          max-width: 1250px;
          margin: 0 auto;
          text-align: center;
        }
        .featuresGrid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          margin-top: 55px;
        }
        .featureCard {
          background: #f8fafc;
          padding: 32px 24px;
          border-radius: 14px;
          border: 1px solid #e8edf3;
          transition: all 0.3s ease;
        }
        .featureCard:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 28px rgba(16, 43, 80, 0.08);
          border-color: #ffd45a;
          background: white;
        }
        .featureIcon {
          font-size: 32px;
          margin-bottom: 16px;
        }
        .featureTitle {
          font-size: 17px;
          color: #102b50;
          margin-bottom: 10px;
          font-weight: 600;
          font-family: 'PublicSans', sans-serif;
        }
        .featureDescription {
          font-size: 13px;
          color: #718096;
          line-height: 1.7;
        }
        .ctaSection {
          padding: 90px 7%;
          background: #102b50;
          text-align: center;
        }
        .ctaContainer {
          max-width: 700px;
          margin: 0 auto;
        }
        .ctaTitle {
          font-size: 32px;
          color: white;
          margin-bottom: 16px;
          font-family: 'Oswald', sans-serif;
          font-weight: 700;
        }
        .ctaTitleSpan {
          color: #ffd45a;
        }
        .ctaDescription {
          color: #cbd5e1;
          font-size: 15px;
          line-height: 1.8;
          margin-bottom: 32px;
        }
        .ctaButtons {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .ctaPrimary {
          background: #ffd45a;
          color: #102b50;
          padding: 14px 28px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          font-family: 'JakartaSans', sans-serif;
          transition: all 0.2s ease;
        }
        .ctaPrimary:hover {
          background: #e8c03d;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(194, 154, 41, 0.3);
        }
        .ctaSecondary {
          color: white;
          border: 2px solid white;
          padding: 14px 28px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          font-family: 'JakartaSans', sans-serif;
          transition: all 0.2s ease;
        }
        .ctaSecondary:hover {
          background: rgba(255, 212, 90, 0.1);
          border-color: #ffd45a;
          color: #ffd45a;
          transform: translateY(-2px);
        }
        .footer {
          background: #0b203b;
          padding: 25px;
          text-align: center;
          color: #9eafc4;
          font-size: 12px;
          font-family: 'JakartaSans', sans-serif;
        }
        @media (max-width: 900px) {
          .stepsGrid,
          .featuresGrid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 600px) {
          .hero {
            min-height: 340px;
            padding: 55px 5%;
          }
          .sectionTitle {
            font-size: 29px;
          }
          .stepsGrid,
          .featuresGrid {
            grid-template-columns: 1fr;
            max-width: 400px;
            margin-left: auto;
            margin-right: auto;
          }
          .stepsSection,
          .featuresSection,
          .ctaSection {
            padding: 60px 5%;
          }
        }
      `}</style>
    </>
  );
}