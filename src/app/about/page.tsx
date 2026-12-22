import { Metadata } from 'next';
import { AboutContent } from './AboutContent';

export const metadata: Metadata = {
  title: 'About Us | JEEVAN - Disaster Intelligence Platform',
  description: 'Learn about JEEVAN, the disaster intelligence platform for Nepal. Know earlier, prepare better.',
};

export default function AboutPage() {
  return <AboutContent />;
}