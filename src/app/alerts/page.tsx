import { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { AlertsContent } from './AlertsContent';

export const metadata: Metadata = {
  title: 'Alerts Center | JEEVAN',
  description: 'Real-time disaster alerts and advisories for Nepal',
};

export default function AlertsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <main role="main">
        <AlertsContent />
      </main>
    </div>
  );
}