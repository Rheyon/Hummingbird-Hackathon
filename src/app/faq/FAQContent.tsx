'use client';

import { useState } from 'react';
import styles from './FAQContent.module.css';

const FAQS = [
  {
    question: 'What is JEEVAN?',
    answer: 'JEEVAN is an AI-powered disaster awareness platform designed to help people stay informed, prepared and aware of potential disasters.',
  },
  {
    question: 'How does JEEVAN work?',
    answer: 'JEEVAN uses technology and available information to help users understand potential risks, access relevant alerts and prepare for emergencies.',
  },
  {
    question: 'What types of disasters does it cover?',
    answer: 'The platform is designed around disaster awareness relevant to Nepal, including earthquakes, floods, landslides and other natural hazards.',
  },
  {
    question: 'Can I receive disaster alerts?',
    answer: 'JEEVAN is designed to provide relevant disaster alerts and information to help users stay aware of potential threats.',
  },
  {
    question: 'Is JEEVAN designed for Nepal?',
    answer: 'Yes! JEEVAN is designed with Nepal\'s geographical conditions and disaster-related challenges in mind.',
  },
  {
    question: 'Does JEEVAN replace emergency services?',
    answer: 'No. JEEVAN is an awareness and preparedness tool. Always follow official government warnings and instructions from emergency response authorities.',
  },
] as const;

export function FAQContent() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
        * {
          font-family: 'Poppins', sans-serif;
        }
      `}</style>
      <div className={styles.faqHero}>
        <div className={styles.heroContent}>
          <p className={styles.heroEyebrow}>NEED SOME ANSWERS?</p>
          <h1 className={styles.heroTitle}>Frequently Asked <span className={styles.heroTitleSpan}>Questions</span></h1>
          <h3 className={styles.heroTagline}>
            Everything you need to know about JEEVAN.
          </h3>
        </div>
      </div>

      <section className={styles.faqSection}>
      <div className={styles.faqContainer}>
        {FAQS.map((faq, index) => (
          <div key={index} className={`${styles.faqItem} ${activeIndex === index ? styles.faqItemActive : ''}`}>
            <button
              className={styles.faqQuestion}
              onClick={() => {
                setActiveIndex(prev => prev === index ? null : index);
              }}
              aria-expanded={activeIndex === index}
            >
              {faq.question}
              <span className={styles.faqQuestionSpan}>+</span>
            </button>
            <div className={styles.faqAnswer}>
              <p className={styles.faqAnswerParagraph}>{faq.answer}</p>
            </div>
          </div>
        ))}
      </div>
    </section>

    <section className={styles.faqHelp}>
      <h2 className={styles.faqHelpTitle}>Still have <span className={styles.faqHelpTitleSpan}>questions?</span></h2>
      <p className={styles.faqHelpParagraph}>
        We&apos;re working towards making Nepal a safer place.
      </p>
      <a href="/about" className={styles.faqHelpLink}>Meet Our Team</a>
    </section>

    <footer className={styles.faqFooter}>
      © 2026 JEEVAN | Built for Nepal. Designed around you.
    </footer>
    </>
  );
}