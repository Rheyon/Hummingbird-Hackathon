import { Metadata } from 'next';
import { FAQContent } from './FAQContent';

export const metadata: Metadata = {
  title: 'FAQ | JEEVAN - Disaster Intelligence Platform',
  description: 'Frequently asked questions about JEEVAN disaster intelligence platform for Nepal.',
};

export default function FAQPage() {
  return <FAQContent />;
}