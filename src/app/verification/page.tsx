'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { Incident, Language } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { IncidentCard } from '@/components/incidents/IncidentCard';
import { clsx } from 'clsx';

export default function VerificationPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [verifying, setVerifying] = useState<string | null>(null);

  const fetchIncidents = async () => {
    try {
      const response = await fetch('/api/incidents?status=PENDING,UNDER_VERIFICATION,AI_PROCESSING');
      if (!response.ok) {
        throw new Error('Failed to fetch incidents');
      }
      const data = await response.json();
      // API returns array directly or wrapped in { incidents: [...] }
      const incidents = Array.isArray(data) ? data : (data.incidents || data || []);
      setIncidents(incidents);
    } catch (error) {
      console.error('Failed to fetch incidents:', error);
      alert('Failed to fetch incidents: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchIncidents();
    });
  }, []);

  const handleVerify = async (incidentId: string, status: 'APPROVED' | 'REJECTED', notes?: string) => {
    setVerifying(incidentId);
    try {
      // Map APPROVED to VERIFIED status, REJECTED stays REJECTED
      const mappedStatus = status === 'APPROVED' ? 'VERIFIED' : 'REJECTED';
      const response = await fetch(`/api/incidents/${incidentId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: mappedStatus, notes }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Verification failed');
      }
      fetchIncidents();
      setSelectedIncident(null);
    } catch (error) {
      console.error('Verification failed:', error);
      alert('Verification failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setVerifying(null);
    }
  };

  const t = {
    title: language === 'ne' ? 'सत्यापन कार्यफलक' : 'Verification Workflow',
    subtitle: language === 'ne' ? 'घटनाहरू समीक्षा गर्नुहोस् र सत्यापन गर्नुहोस्' : 'Review and verify incidents',
    pendingReview: language === 'ne' ? 'समीक्षाको लागि प्रतीक्षारत' : 'Pending Review',
    underVerification: language === 'ne' ? 'सत्यापन अन्तर्गत' : 'Under Verification',
    aiProcessing: language === 'ne' ? 'AI प्रक्रियामा' : 'AI Processing',
    noIncidents: language === 'ne' ? 'सत्यापनका लागि कुनै घटना छैन' : 'No incidents pending verification',
    loading: language === 'ne' ? 'लोड हुँदै...' : 'Loading...',
    verify: language === 'ne' ? 'सत्यापन गर्नुहोस्' : 'Verify',
    reject: language === 'ne' ? 'अस्वीकार गर्नुहोस्' : 'Reject',
    startVerification: language === 'ne' ? 'सत्यापन सुरु गर्नुहोस्' : 'Start Verification',
    verifying: language === 'ne' ? 'सत्यापन गर्दै...' : 'Verifying...',
    verificationNotes: language === 'ne' ? 'सत्यापन टिप्पणीहरू' : 'Verification Notes',
    notesPlaceholder: language === 'ne' ? 'सत्यापनका लागि टिप्पणीहरू वैकल्पिक' : 'Optional notes for verification',
    confirmVerify: language === 'ne' ? 'यस घटनालाई सत्यापित गर्नुहुन्छ?' : 'Verify this incident?',
    confirmReject: language === 'ne' ? 'यस घटनालाई अस्वीकार गर्नुहुन्छ?' : 'Reject this incident?',
    demoNotice: language === 'ne'
      ? 'डेमो मोड: यो कार्यफलक केवल प्रदर्शनका लागि हो।'
      : 'Demo Mode: This workflow is for demonstration purposes only.',
  };

  const pendingIncidents = incidents.filter(i =>
    i.status === 'PENDING' || i.status === 'UNDER_VERIFICATION' || i.status === 'AI_PROCESSING'
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">{t.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.102 1.101m-.758 4.899l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.102 1.101" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.title}</h1>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    language === 'en'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('ne')}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    language === 'ne'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  ने
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Demo Notice */}
      <div className="bg-warning-50 dark:bg-warning-900/20 border-b border-warning-200 dark:border-warning-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-center text-sm text-warning-800 dark:text-warning-200">
          {t.demoNotice}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Summary */}
        <section className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card variant="elevated" padding="md" className="border-l-4 border-warning-500">
              <CardContent className="flex items-center gap-4">
                <div className="w-12 h-12 bg-warning-100 dark:bg-warning-900/30 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {incidents.filter(i => i.status === 'PENDING').length}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t.pendingReview}</p>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated" padding="md" className="border-l-4 border-primary-500">
              <CardContent className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {incidents.filter(i => i.status === 'UNDER_VERIFICATION').length}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t.underVerification}</p>
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated" padding="md" className="border-l-4 border-primary-600">
              <CardContent className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {incidents.filter(i => i.status === 'AI_PROCESSING').length}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t.aiProcessing}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Incident List */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t.pendingReview} ({pendingIncidents.length})
          </h2>

          <div className="space-y-4">
            {pendingIncidents.length === 0 ? (
              <Card variant="elevated" padding="lg" className="text-center">
                <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{t.noIncidents}</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  {language === 'ne' ? 'सबै घटनाहरू सत्यापित भएका छन्' : 'All incidents have been verified'}
                </p>
              </Card>
            ) : (
              pendingIncidents.map(incident => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  language={language}
                  onClick={() => setSelectedIncident(incident)}
                  showActions={true}
                  onVerify={handleVerify}
                  isVerifying={verifying === incident.id}
                />
              ))
            )}
          </div>
        </section>
      </main>

      {/* Verification Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
             onClick={() => setSelectedIncident(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
               onClick={e => e.stopPropagation()}>
            <IncidentCard
              incident={selectedIncident}
              language={language}
              onClick={() => {}}
              showActions={true}
              onVerify={handleVerify}
              isVerifying={verifying === selectedIncident.id}
              onClose={() => setSelectedIncident(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}