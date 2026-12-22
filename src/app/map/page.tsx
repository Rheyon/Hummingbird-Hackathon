import { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { MapContent } from './MapContent';

export const metadata: Metadata = {
  title: 'Disaster Map | JEEVAN',
  description: 'Interactive map showing real-time disaster incidents across Nepal',
};

export default function MapPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <main role="main">
        <MapContent />
      </main>
    </div>
  );
}