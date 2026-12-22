'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { Incident, Language, UrgencyLevel } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { IncidentCard } from '@/components/incidents/IncidentCard';
import { clsx } from 'clsx';

const URGENCY_LABELS: Record<UrgencyLevel, { en: string; ne: string }> = {
  CRITICAL: { en: 'Critical', ne: 'अति गम्भीर' },
  HIGH: { en: 'High', ne: 'उच्च' },
  MODERATE: { en: 'Moderate', ne: 'मध्यम' },
  LOW: { en: 'Low', ne: 'कम' },
};

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUrgency, setFilterUrgency] = useState<UrgencyLevel | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const incidentsPerPage = 10;

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: incidentsPerPage.toString(),
      });
      if (searchQuery) params.append('search', searchQuery);
      if (filterUrgency !== 'all') params.append('urgency', filterUrgency);
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (filterCategory !== 'all') params.append('category', filterCategory);

      const response = await fetch(`/api/incidents?${params.toString()}`);
      const data = await response.json();
      setIncidents(data.incidents || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error('Failed to fetch incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchIncidents();
    });
  }, [currentPage, searchQuery, filterUrgency, filterStatus, filterCategory]);

  const t = {
    title: language === 'ne' ? 'घटना सूची' : 'Incident List',
    subtitle: language === 'ne' ? 'सबै रिपोर्ट गरिएका घटनाहरू ब्राउज गर्नुहोस्' : 'Browse all reported incidents',
    search: language === 'ne' ? 'खोज्नुहोस्...' : 'Search...',
    searchPlaceholder: language === 'ne' ? 'शीर्षक, विवरण, स्थानबाट खोज्नुहोस्' : 'Search by title, description, location',
    filterUrgency: language === 'ne' ? 'तात्कालिकता' : 'Urgency',
    filterStatus: language === 'ne' ? 'स्थिति' : 'Status',
    filterCategory: language === 'ne' ? 'श्रेणी' : 'Category',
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
    page: language === 'ne' ? 'पृष्ठ' : 'Page',
    of: language === 'ne' ? 'का' : 'of',
    previous: language === 'ne' ? 'अघिल्लो' : 'Previous',
    next: language === 'ne' ? 'अर्को' : 'Next',
    demoNotice: language === 'ne'
      ? 'डेमो डेटा: यो डेटा केवल प्रदर्शनका लागि हो। वास्तविक तथ्यांकहरू भिन्न हुन सक्छन्।'
      : 'Demo Data: This data is for demonstration purposes only. Actual statistics may differ.',
  };

  const statusOptions = [
    { value: 'VERIFIED', labelEn: t.verified, labelNe: t.verified },
    { value: 'PENDING', labelEn: t.pending, labelNe: t.pending },
    { value: 'UNDER_VERIFICATION', labelEn: t.underVerification, labelNe: t.underVerification },
    { value: 'REJECTED', labelEn: t.rejected, labelNe: t.rejected },
    { value: 'AI_PROCESSING', labelEn: t.aiProcessing, labelNe: t.aiProcessing },
  ];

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
        {/* Search and Filters */}
        <section className="mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="md:col-span-2 lg:col-span-2">
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.search}
                </label>
                <Input
                  id="search"
                  type="search"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="filter-urgency" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.filterUrgency}
                </label>
                <Select
                  id="filter-urgency"
                  options={[
                    { value: 'all', label: t.all },
                    { value: 'CRITICAL', label: t.critical },
                    { value: 'HIGH', label: t.high },
                    { value: 'MODERATE', label: t.moderate },
                    { value: 'LOW', label: t.low },
                  ]}
                  value={filterUrgency}
                  onChange={(e) => {
                    setFilterUrgency(e.target.value as UrgencyLevel | 'all');
                    setCurrentPage(1);
                  }}
                  placeholder={t.all}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="filter-status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.filterStatus}
                </label>
                <Select
                  id="filter-status"
                  options={statusOptions.map(o => ({ value: o.value, label: language === 'ne' ? o.labelNe : o.labelEn }))}
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={t.all}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="filter-category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.filterCategory}
                </label>
                <Select
                  id="filter-category"
                  options={[
                    { value: 'all', label: t.all },
                    { value: 'EARTHQUAKE', label: language === 'ne' ? 'भूकम्प' : 'Earthquake' },
                    { value: 'FLOOD', label: language === 'ne' ? 'बाढ' : 'Flood' },
                    { value: 'LANDSLIDE', label: language === 'ne' ? 'पहिरो' : 'Landslide' },
                    { value: 'FIRE', label: language === 'ne' ? 'आगो' : 'Fire' },
                    { value: 'STORM', label: language === 'ne' ? 'आँधी' : 'Storm' },
                    { value: 'OTHER', label: language === 'ne' ? 'अन्य' : 'Other' },
                  ]}
                  value={filterCategory}
                  onChange={(e) => {
                    setFilterCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={t.all}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Incident List */}
        <section>
          <div className="space-y-4">
            {incidents.length === 0 ? (
              <Card variant="elevated" padding="lg" className="text-center">
                <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{t.noIncidents}</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  {language === 'ne' ? 'फिल्टरहरू समायोजन गर्नुहोस् वा नयाँ घटना रिपोर्ट गर्नुहोस्' : 'Try adjusting your filters or report a new incident'}
                </p>
              </Card>
            ) : (
              incidents.map(incident => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  language={language}
                  onClick={() => {}}
                  showActions={false}
                />
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                {t.previous}
              </Button>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t.page} {currentPage} {t.of} {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                {t.next}
              </Button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}