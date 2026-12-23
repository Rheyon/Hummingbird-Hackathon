'use client';

import styles from './AboutContent.module.css';

const TEAM_MEMBERS = [
  {
    initials: 'IM',
    name: 'Ishreya Manandhar',
    role: 'Coder',
    number: '01 / TEAM',
  },
  {
    initials: 'AN',
    name: 'Aayam Neupane',
    role: 'Presentation Specialist',
    number: '02 / TEAM',
  },
  {
    initials: 'AL',
    name: 'Asal Lamixhane',
    role: 'Researcher',
    number: '03 / TEAM',
  },
  {
    initials: 'RJ',
    name: 'Rheyon Joshi',
    role: 'ML Engineer',
    number: '04 / TEAM',
  },
] as const;

const MISSION_CARDS = [
  {
    icon: '🌍',
    title: 'Our Mission',
    description: 'To make disaster awareness and preparedness more accessible through intelligent technology.',
  },
  {
    icon: '🤖',
    title: 'Our Approach',
    description: 'Combining machine learning, research and web technologies to create meaningful solutions.',
  },
  {
    icon: '🇳🇵',
    title: 'Our Vision',
    description: 'A more informed and prepared Nepal where communities can face uncertainty with confidence.',
  },
] as const;

export function AboutContent() {
  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
        * {
          font-family: 'Poppins', sans-serif;
        }
      `}</style>

      {/* Hero Section - matching original About us.html exactly */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.eyebrow}>GET TO KNOW US</div>

          <h1 className={styles.heroTitle}>
            A team driven by<br />
            <span className={styles.heroTitleSpan}>a safer tomorrow.</span>
          </h1>

          <p className={styles.heroParagraph}>
            Behind JEEVAN is a team of passionate builders
            bringing technology, artificial intelligence and
            research together to make Nepal more disaster-ready.
          </p>
        </div>
      </section>

      {/* About Section - matching original About us.html exactly */}
      <section className={styles.about}>
        <div className={styles.sectionTag}>WHO WE ARE</div>

        <h2 className={styles.sectionTitle}>
          More than just <span className={styles.sectionTitleSpan}>technology.</span>
        </h2>

        <p className={styles.aboutDescription}>
          JEEVAN is built around one simple belief: being prepared
          can make all the difference. We aim to use technology and
          AI to improve disaster awareness, deliver meaningful
          information and help communities make better decisions
          before the unexpected happens.
        </p>

        <div className={styles.missionContainer}>
          {MISSION_CARDS.map((card) => (
            <div key={card.title} className={styles.missionCard}>
              <div className={styles.missionIcon}>{card.icon}</div>
              <h3 className={styles.missionCardTitle}>{card.title}</h3>
              <p className={styles.missionCardParagraph}>{card.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Section - matching original About us.html exactly */}
      <section className={styles.team}>
        <div className={styles.sectionTag}>THE PEOPLE BEHIND JEEVAN</div>

        <h2 className={styles.sectionTitle}>
          Meet the <span className={styles.sectionTitleSpan}>Team</span>
        </h2>

        <p className={styles.teamSubtitle}>
          Four builders. Different skills. One mission.
        </p>

        <div className={styles.teamGrid}>
          {TEAM_MEMBERS.map((member) => (
            <div key={member.name} className={styles.memberCard}>
              <div className={styles.memberImage}>
                <div className={styles.initials}>{member.initials}</div>
              </div>

              <div className={styles.memberInfo}>
                <h3 className={styles.memberInfoTitle}>{member.name}</h3>
                <p className={styles.memberInfoRole}>{member.role}</p>
                <div className={styles.memberNumber}>{member.number}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Closing Section - matching original About us.html exactly */}
      <section className={styles.closing}>
        <h2 className={styles.closingTitle}>
          Building a <span className={styles.sectionTitleSpan}>safer Nepal.</span>
        </h2>

        <p className={styles.closingParagraph}>
          Every line of code, every idea and every discovery
          brings us one step closer to a world where preparation
          comes before uncertainty.
        </p>
      </section>

      <footer className={styles.footer}>
        © 2026 JEEVAN | Built for Nepal. Designed around you.
      </footer>

      <style jsx>{`
        .hero {
          min-height: 410px;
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
            url("https://images.unsplash.com/photo-1472396961693-142e6e269027")
            center 48% / cover no-repeat;
        }

        .heroContent {
          position: relative;
          z-index: 2;
          max-width: 750px;
          color: white;
        }

        .eyebrow {
          color: #ffd45a;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 2px;
          margin-bottom: 20px;
        }

        .heroTitle {
          font-size: clamp(38px, 5vw, 65px);
          line-height: 1.2;
          margin-bottom: 20px;
          font-family: 'Oswald', sans-serif;
        }

        .heroTitleSpan {
          color: #ffd45a;
        }

        .heroParagraph {
          font-size: 15px;
          line-height: 1.9;
          color: #e0e7f0;
          max-width: 650px;
        }

        .about {
          padding: 85px 8%;
          text-align: center;
          background: #f8fafc;
        }

        .sectionTag {
          color: #c29a29;
          font-weight: 600;
          font-size: 12px;
          letter-spacing: 3px;
          margin-bottom: 14px;
          text-transform: uppercase;
        }

        .sectionTitle {
          font-size: 38px;
          color: #102b50;
          margin-bottom: 20px;
          font-family: 'Oswald', sans-serif;
          font-weight: 700;
        }

        .sectionTitleSpan {
          color: #c29a29;
        }

        .aboutDescription {
          max-width: 780px;
          margin: 0 auto 0;
          color: #64748b;
          font-size: 15px;
          line-height: 2;
        }

        .missionContainer {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 25px;
          margin-top: 55px;
          text-align: left;
        }

        .missionCard {
          background: white;
          padding: 35px 25px;
          border-radius: 14px;
          border: 1px solid #e8edf3;
          transition: all 0.35s ease;
        }

        .missionCard:hover {
          transform: translateY(-8px);
          box-shadow: 0 15px 35px rgba(16, 43, 80, 0.1);
          border-color: #ffd45a;
        }

        .missionIcon {
          width: 52px;
          height: 52px;
          background: #fff5d5;
          border-radius: 12px;
          display: grid;
          place-items: center;
          font-size: 25px;
          margin-bottom: 20px;
        }

        .missionCardTitle {
          font-size: 18px;
          color: #102b50;
          margin-bottom: 12px;
          font-weight: 600;
        }

        .missionCardParagraph {
          font-size: 13px;
          color: #718096;
          line-height: 1.8;
        }

        .team {
          padding: 90px 7%;
          background: #eef3f8;
          text-align: center;
        }

        .teamSubtitle {
          color: #718096;
          font-size: 14px;
          margin-bottom: 55px;
        }

        .teamGrid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
          max-width: 1250px;
          margin: 0 auto;
        }

        .memberCard {
          background: white;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid #e2e9f1;
          transition: all 0.4s ease;
        }

        .memberCard:hover {
          transform: translateY(-10px);
          box-shadow: 0 18px 40px rgba(16, 43, 80, 0.13);
        }

        .memberImage {
          height: 220px;
          background: linear-gradient(145deg, #102b50, #1c4774);
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
          overflow: hidden;
        }

        .memberImage::before {
          content: "";
          position: absolute;
          width: 180px;
          height: 180px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 50%;
        }

        .memberImage::after {
          content: "";
          position: absolute;
          width: 230px;
          height: 230px;
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 50%;
        }

        .initials {
          font-size: 65px;
          font-weight: 700;
          color: #ffd45a;
          position: relative;
          z-index: 2;
          letter-spacing: 3px;
        }

        .memberInfo {
          padding: 25px 12px 30px;
        }

        .memberInfoTitle {
          font-size: 17px;
          color: #102b50;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .memberInfoRole {
          color: #b08b27;
          font-size: 13px;
          font-weight: 500;
        }

        .memberNumber {
          font-size: 11px;
          color: #9aa8b7;
          margin-top: 15px;
          letter-spacing: 2px;
        }

        .closing {
          background: #102b50;
          padding: 65px 8%;
          text-align: center;
          color: white;
        }

        .closingTitle {
          font-size: 32px;
          margin-bottom: 15px;
          font-family: 'Oswald', sans-serif;
          font-weight: 700;
        }

        .closingParagraph {
          color: #cbd5e1;
          font-size: 14px;
          line-height: 1.8;
          max-width: 650px;
          margin: 0 auto;
        }

        .footer {
          background: #0b203b;
          padding: 25px;
          text-align: center;
          color: #9eafc4;
          font-size: 12px;
        }

        @media (max-width: 900px) {
          .teamGrid {
            grid-template-columns: repeat(2, 1fr);
          }

          .missionContainer {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .hero {
            min-height: 370px;
            padding: 55px 7%;
          }

          .sectionTitle {
            font-size: 29px;
          }

          .teamGrid {
            grid-template-columns: 1fr;
            max-width: 340px;
          }

          .memberImage {
            height: 200px;
          }
        }
      `}</style>
    </>
  );
}