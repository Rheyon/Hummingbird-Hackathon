'use client';

import { useState } from 'react';

const FAQS = [
  {
    question: 'What is JEEVAN?',
    answer: 'JEEVAN (जीवन) means "life" in Nepali. It is Nepal\'s first AI-powered disaster intelligence platform that transforms multi-source hazard data into actionable intelligence for communities, responders, and decision-makers. We monitor 50+ hazard types across all 77 districts of Nepal.',
    category: 'General',
  },
  {
    question: 'How does JEEVAN detect disasters?',
    answer: 'JEEVAN ingests data from multiple sources including government agencies (NDRRMA, DHM), satellite feeds, seismic sensors, weather stations, social media, and citizen reports. Our AI pipeline classifies, extracts, summarizes, and triages incidents in real-time, delivering alerts within 5 minutes of detection.',
    category: 'Technology',
  },
  {
    question: 'What hazard types does JEEVAN cover?',
    answer: 'We cover 20+ hazard categories including earthquakes, floods, landslides, fires, storms, lightning, hailstorms, cold/heat waves, droughts, epidemics, animal attacks, boat capsizes, road accidents, structural collapses, chemical spills, radiation, avalanches, and glacial lake outburst floods (GLOFs).',
    category: 'Coverage',
  },
  {
    question: 'Is JEEVAN available in Nepali?',
    answer: 'Yes, JEEVAN provides full bilingual support in English and Nepali (नेपाली). You can toggle languages using the language switcher in the navigation bar or on any page. All alerts, advice, and UI elements are available in both languages.',
    category: 'Accessibility',
  },
  {
    question: 'How accurate are the alerts?',
    answer: 'Our AI classification achieves 94%+ accuracy on hazard categorization and urgency assessment. Every alert includes confidence scores and source attribution. We use multiple verification layers including cross-referencing official sources, satellite imagery analysis, and community validation before issuing critical alerts.',
    category: 'Reliability',
  },
  {
    question: 'Can I receive alerts on my phone?',
    answer: 'Yes, JEEVAN supports multiple notification channels including SMS, push notifications, email, and webhooks. You can configure your preferences in the Alerts page by subscribing to specific districts, hazard types, or urgency levels. SMS alerts work on basic phones without internet access.',
    category: 'Notifications',
  },
  {
    question: 'How do I report an incident?',
    answer: 'Use the "Report Incident" button on the homepage or Alerts page. You can submit photos, location, description, and hazard type. Reports are verified by our AI pipeline and cross-referenced with official sources before appearing on the map. Anonymous reporting is supported.',
    category: 'Reporting',
  },
  {
    question: 'Is JEEVAN data open?',
    answer: 'Yes, all hazard data is published under open licenses. We provide API access for researchers, developers, and humanitarian organizations. Our data follows CAP (Common Alerting Protocol) and EDXL (Emergency Data Exchange Language) standards for interoperability.',
    category: 'Data',
  },
  {
    question: 'Who operates JEEVAN?',
    answer: 'JEEVAN is developed and operated by a multidisciplinary team of engineers, data scientists, geospatial experts, and humanitarian coordinators based in Nepal. We collaborate with NDRRMA, DHM, ICIMOD, OpenStreetMap, and other partners. We are an independent platform, not a government agency.',
    category: 'Organization',
  },
  {
    question: 'How can my organization integrate with JEEVAN?',
    answer: 'We offer REST APIs, webhook endpoints, and data exports for institutional partners. Government agencies, NGOs, and research institutions can contact us for dedicated access, custom alerting rules, and integration support. Visit the Alerts page for API documentation.',
    category: 'Integration',
  },
  {
    question: 'Does JEEVAN work offline?',
    answer: 'The web application requires internet connectivity. However, SMS alerts function on basic mobile networks without data. For field teams, we offer offline-capable mobile apps (in development) that cache map tiles and critical alerts for use in connectivity-degraded environments.',
    category: 'Technical',
  },
  {
    question: 'How is JEEVAN funded?',
    answer: 'JEEVAN is funded through grants from humanitarian innovation funds, research partnerships, and institutional subscriptions for API access. Core alerting services remain free for citizens. We do not sell user data or display advertisements.',
    category: 'General',
  },
] as const;

const CATEGORIES = ['All', ...Array.from(new Set(FAQS.map((f) => f.category)))] as const;

export function FAQContent() {
  const [activeCategory, setActiveCategory] = useState<'All' | typeof CATEGORIES[number]>('All');
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const filteredFAQs = activeCategory === 'All' ? FAQS : FAQS.filter((f) => f.category === activeCategory);

  const toggleItem = (index: number) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const isOpen = (index: number) => openItems.has(index);

  return (
    <>
      <section className="faq-hero">
        <div className="hero-content">
          <p className="hero-eyebrow">KNOW EARLIER. PREPARE BETTER.</p>
          <h1 className="hero-title">Frequently Asked <span>Questions</span></h1>
          <p className="hero-tagline">
            Everything you need to know about JEEVAN\'s disaster intelligence platform.
            Can\'t find your answer? <a href="mailto:support@jeevan.np">Contact us</a>
          </p>
        </div>
      </section>

      <section className="faq-section">
        <div className="faq-container">
          <nav className="faq-categories" aria-label="FAQ Categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
              >
                {cat}
              </button>
            ))}
          </nav>

          <div className="faq-list">
            {filteredFAQs.map((faq, index) => {
              const globalIndex = FAQS.indexOf(faq);
              return (
                <details
                  key={globalIndex}
                  className={clsx('faq-item', isOpen(globalIndex) && 'open')}
                  open={isOpen(globalIndex)}
                  onToggle={() => toggleItem(globalIndex)}
                >
                  <summary className="faq-summary" aria-expanded={isOpen(globalIndex)}>
                    <span className="faq-question">{faq.question}</span>
                    <span className="faq-icon" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </summary>
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                </details>
              );
            })}
          </div>

          {filteredFAQs.length === 0 && (
            <div className="faq-empty">
              <p>No questions found in this category.</p>
            </div>
          )}
        </div>
      </section>

      <section className="faq-cta">
        <div className="cta-content">
          <h2>Still Have Questions?</h2>
          <p>Our team is here to help. Reach out for technical support, partnership inquiries, or data access requests.</p>
          <div className="cta-actions">
            <a href="mailto:support@jeevan.np" className="btn btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              Email Support
            </a>
            <a href="/alerts" className="btn btn-secondary">View Live Alerts</a>
          </div>
        </div>
      </section>

      <style jsx>{`
        .faq-hero {
          position: relative;
          padding: 80px 20px;
          background: linear-gradient(135deg, #0f1a2e 0%, #1a2a4a 100%);
          color: white;
          text-align: center;
          overflow: hidden;
        }
        .faq-hero::before {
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
          margin: 0 auto;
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
        }
        .hero-tagline a {
          color: #c29a29;
          text-decoration: underline;
          font-weight: 500;
        }
        .faq-section {
          padding: 80px 20px;
          max-width: 900px;
          margin: 0 auto;
        }
        .faq-container {
          width: 100%;
        }
        .faq-categories {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;
          margin-bottom: 40px;
        }
        .category-btn {
          padding: 10px 20px;
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .category-btn:hover {
          border-color: #c29a29;
          color: #102b50;
        }
        .category-btn.active {
          background: #102b50;
          border-color: #102b50;
          color: white;
        }
        .category-btn:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(194, 154, 41, 0.3);
        }
        .faq-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .faq-item {
          background: white;
          border: 1px solid #e4eaf1;
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.2s ease;
        }
        .faq-item:hover {
          border-color: #c29a29;
          box-shadow: 0 8px 24px rgba(16, 43, 80, 0.08);
        }
        .faq-summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          cursor: pointer;
          list-style: none;
          user-select: none;
        }
        .faq-summary::-webkit-details-marker {
          display: none;
        }
        .faq-question {
          font-size: 16px;
          font-weight: 600;
          color: #102b50;
          line-height: 1.4;
          flex: 1;
          padding-right: 16px;
        }
        .faq-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          color: #9aa8b7;
          flex-shrink: 0;
          transition: transform 0.2s ease, color 0.2s ease;
        }
        .faq-item.open .faq-icon {
          transform: rotate(180deg);
          color: #c29a29;
        }
        .faq-answer {
          padding: 0 24px 24px;
          border-top: 1px solid #f1f3f5;
          animation: slideDown 0.2s ease;
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .faq-answer p {
          font-size: 15px;
          color: #4b5563;
          line-height: 1.7;
          margin: 16px 0 0;
        }
        .faq-answer p:first-child {
          margin-top: 16px;
        }
        .faq-empty {
          text-align: center;
          padding: 60px 20px;
          color: #9aa8b7;
          font-size: 16px;
        }
        .faq-cta {
          padding: 80px 20px;
          background: #f8fafc;
          text-align: center;
        }
        .cta-content {
          max-width: 600px;
          margin: 0 auto;
        }
        .cta-content h2 {
          font-size: clamp(28px, 4vw, 36px);
          font-weight: 700;
          color: #102b50;
          margin-bottom: 16px;
          font-family: 'Oswald', sans-serif;
        }
        .cta-content p {
          font-size: 16px;
          color: #64748b;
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
          gap: 8px;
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
          background: white;
          color: #102b50;
          border: 2px solid #e4eaf1;
        }
        .btn-secondary:hover {
          border-color: #c29a29;
          background: #fefbf0;
        }
        @media (max-width: 768px) {
          .faq-hero,
          .faq-section,
          .faq-cta {
            padding: 60px 16px;
          }
          .faq-summary {
            padding: 16px 20px;
          }
          .faq-question {
            font-size: 15px;
          }
          .faq-answer {
            padding: 0 20px 20px;
          }
          .category-btn {
            padding: 8px 16px;
            font-size: 12px;
          }
        }
      `}</style>
    </>
  );
}

function clsx(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}