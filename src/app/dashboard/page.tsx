'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { Incident, DashboardStats, Language, UrgencyLevel } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, LinkButton } from '@/components/ui/Button';
import { NepalMap } from '@/components/map/NepalMap';
import { IncidentCard } from '@/components/incidents/IncidentCard';
import { clsx } from 'clsx';

type StatCardKey = 'totalIncidents' | 'critical' | 'high' | 'moderate' | 'low' | 'verified' | 'pendingVerification';

const STAT_CARDS: { key: StatCardKey; labelEn: string; labelNe: string; color: string }[] = [
  { key: 'totalIncidents', labelEn: 'Total Incidents', labelNe: 'कुल घटनाहरू', color: 'primary' },
  { key: 'critical', labelEn: 'Critical', labelNe: 'अति गम्भीर', color: 'danger' },
  { key: 'high', labelEn: 'High', labelNe: 'उच्च', color: 'danger' },
  { key: 'moderate', labelEn: 'Moderate', labelNe: 'मध्यम', color: 'warning' },
  { key: 'low', labelEn: 'Low', labelNe: 'कम', color: 'success' },
  { key: 'verified', labelEn: 'Verified', labelNe: 'सत्यापित', color: 'success' },
  { key: 'pendingVerification', labelEn: 'Pending', labelNe: 'प्रतीक्षारत', color: 'warning' },
];

const URGENCY_LABELS: Record<UrgencyLevel, { en: string; ne: string }> = {
  CRITICAL: { en: 'Critical', ne: 'अति गम्भीर' },
  HIGH: { en: 'High', ne: 'उच्च' },
  MODERATE: { en: 'Moderate', ne: 'मध्यम' },
  LOW: { en: 'Low', ne: 'कम' },
};

const URGENCY_COLORS: Record<UrgencyLevel, string> = {
  CRITICAL: 'danger',
  HIGH: 'danger',
  MODERATE: 'warning',
  LOW: 'success',
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [filterUrgency, setFilterUrgency] = useState<UrgencyLevel | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchData = async (signal: AbortSignal) => {
    try {
      const [statsRes, incidentsRes] = await Promise.all([
        fetch('/api/incidents?action=stats', { signal }),
        fetch('/api/incidents', { signal }),
      ]);

      // Parse each response exactly once
      const statsText = await statsRes.text();
      const incidentsText = await incidentsRes.text();

      let statsData: unknown = null;
      let incidentsData: unknown = null;

      if (statsRes.ok && statsText) {
        try {
          statsData = JSON.parse(statsText);
        } catch {
          console.warn('Stats API returned invalid JSON');
        }
      }

      if (incidentsRes.ok && incidentsText) {
        try {
          incidentsData = JSON.parse(incidentsText);
        } catch {
          console.warn('Incidents API returned invalid JSON');
        }
      }

      // Check for abort before any state updates
      if (signal.aborted) return;

      // Handle stats response
      if (!statsRes.ok) {
        console.warn('Stats API returned error:', statsRes.status);
        setStats(null);
      } else if (statsData && typeof statsData === 'object' && !Array.isArray(statsData)) {
        setStats(statsData as DashboardStats);
      } else {
        setStats(null);
      }

      if (signal.aborted) return;

      // Handle incidents response
      if (!incidentsRes.ok) {
        console.warn('Incidents API returned error:', incidentsRes.status);
        setIncidents([]);
      } else if (Array.isArray(incidentsData)) {
        setIncidents(incidentsData);
      } else if (incidentsData && typeof incidentsData === 'object' && Array.isArray((incidentsData as Record<string, unknown>).incidents)) {
        setIncidents((incidentsData as { incidents: Incident[] }).incidents);
      } else {
        console.warn('Incidents API returned unexpected structure:', incidentsData);
        setIncidents([]);
      }

      if (signal.aborted) return;

      // Set visible error if either request failed
      if (!statsRes.ok || !incidentsRes.ok) {
        setError(
          `Failed to load dashboard data: Stats ${statsRes.ok ? 'OK' : `HTTP ${statsRes.status}`}, Incidents ${incidentsRes.ok ? 'OK' : `HTTP ${incidentsRes.status}`}`
        );
      } else {
        setError(null);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return; // Ignore abort errors
      }
      if (signal.aborted) return;
      console.error('Failed to fetch data:', err);
      setIncidents([]);
      setStats(null);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadData = async () => {
      await fetchData(signal);
    };

    loadData();

    return () => controller.abort();
  }, []);

  const filteredIncidents = incidents.filter(incident => {
    if (filterUrgency !== 'all' && incident.urgency !== filterUrgency) return false;
    if (filterStatus !== 'all' && incident.status !== filterStatus) return false;
    return true;
  });

  const t = {
    dashboard: language === 'ne' ? 'ड्यासबोर्ड' : 'Dashboard',
    stats: language === 'ne' ? 'आँकडाहरू' : 'Statistics',
    incidents: language === 'ne' ? 'घटनाहरू' : 'Incidents',
    mapView: language === 'ne' ? 'नक्शा दृश्य' : 'Map View',
    listView: language === 'ne' ? 'सूची दृश्य' : 'List View',
    filterUrgency: language === 'ne' ? 'तात्कालिकताबाट फिल्टर' : 'Filter by Urgency',
    filterStatus: language === 'ne' ? 'स्थितिबाट फिल्टर' : 'Filter by Status',
    all: language === 'ne' ? 'सबै' : 'All',
    critical: language === 'ne' ? 'अति गम्भीर' : 'Critical',
    high: language === 'ne' ? 'उच्च' : 'High',
    moderate: language === 'ne' ? 'मध्यम' : 'Moderate',
    low: language === 'ne' ? 'कम' : 'Low',
    verified: language === 'ne' ? 'सत्यापित' : 'Verified',
    pending: language === 'ne' ? 'प्रतीक्षारत' : 'Pending',
    underVerification: language === 'ne' ? 'सत्यापनमा' : 'Under Verification',
    rejected: language === 'ne' ? 'अस्वीकृत' : 'Rejected',
    aiProcessing: language === 'ne' ? 'AI प्रक्रियामा' : 'AI Processing',
    noIncidents: language === 'ne' ? 'कुनै घटना फेला परेन' : 'No incidents found',
    loading: language === 'ne' ? 'लोड हुँदै...' : 'Loading...',
    demoNotice: language === 'ne'
      ? 'डेमो डेटा: यो डेटा केवल प्रदर्शनका लागि हो। वास्तविक तथ्यांकहरू भिन्न हुन सक्छन्।'
      : 'Demo Data: This data is for demonstration purposes only. Actual statistics may differ.',
    selectIncident: language === 'ne' ? 'विवरणका लागि घटना छान्नुहोस्' : 'Select an incident to view details',
  };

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
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.dashboard}</h1>
            </div>

            <div className="flex items-center gap-4">
              {/* Language Toggle */}
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setLanguage('en')}
                  className={clsx(
                    'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                    language === 'en'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  )}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('ne')}
                  className={clsx(
                    'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                    language === 'ne'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  )}
                >
                  ने
                </button>
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('map')}
                  className={clsx(
                    'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                    viewMode === 'map'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  )}
                >
                  {t.mapView}
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={clsx(
                    'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  )}
                >
                  {t.listView}
                </button>
              </div>

              <LinkButton variant="primary" href="/report">
                {language === 'ne' ? 'घटना रिपोर्ट गर्नुहोस्' : 'Report Incident'}
              </LinkButton>
            </div>
          </div>
        </div>
      </header>

      {/* Demo Notice Banner */}
      <div className="bg-warning-50 dark:bg-warning-900/20 border-b border-warning-200 dark:border-warning-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-center text-sm text-warning-800 dark:text-warning-200">
          {t.demoNotice}
        </div>
      </div>

      {/* Dashboard Error Message */}
      {error && (
        <div className="bg-danger-50 dark:bg-danger-900/20 border-b border-danger-200 dark:border-danger-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center gap-3 text-danger-800 dark:text-danger-200">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">{error}</span>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <section aria-labelledby="stats-heading" className="mb-8">
          <h2 id="stats-heading" className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{t.stats}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {STAT_CARDS.map(card => (
              <Card key={card.key} variant="elevated" padding="md">
                <CardContent className="flex flex-col items-center text-center">
                  <div className={clsx(
                    'text-3xl font-bold mb-1',
                    card.color === 'primary' && 'text-primary-600 dark:text-primary-400',
                    card.color === 'danger' && 'text-danger-600 dark:text-danger-400',
                    card.color === 'warning' && 'text-warning-600 dark:text-warning-400',
                    card.color === 'success' && 'text-success-600 dark:text-success-400'
                  )}>
                    {stats ? (stats as Record<StatCardKey, number>)[card.key] : 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ne' ? card.labelNe : card.labelEn}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Filters */}
        <section className="mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="filter-urgency" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.filterUrgency}
              </label>
              <select
                id="filter-urgency"
                value={filterUrgency}
                onChange={(e) => setFilterUrgency(e.target.value as UrgencyLevel | 'all')}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="all">{t.all}</option>
                <option value="CRITICAL">{t.critical}</option>
                <option value="HIGH">{t.high}</option>
                <option value="MODERATE">{t.moderate}</option>
                <option value="LOW">{t.low}</option>
              </select>
            </div>
            <div className="flex-1">
              <label htmlFor="filter-status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.filterStatus}
              </label>
              <select
                id="filter-status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="all">{t.all}</option>
                <option value="VERIFIED">{t.verified}</option>
                <option value="PENDING">{t.pending}</option>
                <option value="UNDER_VERIFICATION">{t.underVerification}</option>
                <option value="REJECTED">{t.rejected}</option>
                <option value="AI_PROCESSING">{t.aiProcessing}</option>
              </select>
            </div>
          </div>
        </section>

        {/* Map or List View */}
        <section aria-labelledby="incidents-heading">
          <h2 id="incidents-heading" className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t.incidents} ({filteredIncidents.length})
          </h2>

          {viewMode === 'map' ? (
            <div className="h-[600px] rounded-xl overflow-hidden">
              <NepalMap
                incidents={filteredIncidents}
                selectedIncident={selectedIncident}
                onIncidentClick={setSelectedIncident}
                language={language}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredIncidents.length === 0 ? (
                <Card variant="elevated" padding="lg" className="text-center">
                  <p className="text-gray-500 dark:text-gray-400">{t.noIncidents}</p>
                </Card>
              ) : (
                filteredIncidents.map(incident => (
                  <IncidentCard
                    key={incident.id}
                    incident={incident}
                    language={language}
                    onClick={() => setSelectedIncident(incident)}
                    showActions={false}
                  />
                ))
              )}
            </div>
          )}

          {/* Selected Incident Detail */}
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
                />
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}