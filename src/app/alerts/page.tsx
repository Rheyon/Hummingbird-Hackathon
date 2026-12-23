import { Metadata } from 'next';
import { AlertsContent } from './AlertsContent';

export const metadata: Metadata = {
  title: 'Alerts Center | JEEVAN',
  description: 'Real-time disaster alerts and advisories for Nepal',
};

export default function AlertsPage() {
  return (
    <main role="main">
      <AlertsContent />
    </main>
  );
}