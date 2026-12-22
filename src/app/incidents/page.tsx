'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useCallback } from 'react';
import { Incident, Language, UrgencyLevel, IncidentStatus } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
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

const STATUS_LABELS: Record<IncidentStatus, { en: string; ne: string }> = {
  PENDING: { en: 'Pending', ne: 'प्रतीक्षारत' },
  AI_PROCESSING: { en: 'AI Processing', ne: 'AI प्रक्रियाधीन' },
  AI_COMPLETE: { en: 'AI Complete', ne: 'AI पूर्ण' },
  UNDER_VERIFICATION: { en: 'Under Verification', ne: 'सत्यापनाधीन' },
  VERIFIED: { en: 'Verified', ne: 'सत्यापित' },
  REJECTED: { en: 'Rejected', ne: 'अस्वीकारित' },
  ARCHIVED: { en: 'Archived', ne: 'संग्रहित' },
};

const HAZARD_LABELS: Record<string, { en: string; ne: string }> = {
  EARTHQUAKE: { en: 'Earthquake', ne: 'भूकम्प' },
  FLOOD: { en: 'Flood', ne: 'बाढ' },
  LANDSLIDE: { en: 'Landslide', ne: 'पहिरो' },
  FIRE: { en: 'Fire', ne: 'आगो' },
  STORM: { en: 'Storm', ne: 'आँधी' },
  LIGHTNING: { en: 'Lightning', ne: 'बिजुली' },
  THUNDERBOLT: { en: 'Thunderbolt', ne: 'बिजुली' },
  HAILSTORM: { en: 'Hailstorm', ne: 'असिना' },
  COLD_WAVE: { en: 'Cold Wave', ne: 'शीतलहर' },
  HEAT_WAVE: { en: 'Heat Wave', ne: 'घाम ताप' },
  DROUGHT: { en: 'Drought', ne: 'सुका' },
  EPIDEMIC: { en: 'Epidemic', ne: 'महामारी' },
  ANIMAL_ATTACK: { en: 'Animal Attack', ne: 'जनावर घटना' },
  BOAT_CAPSIZE: { en: 'Boat Capsize', ne: 'डुन्गा डुब्नु' },
  ROAD_ACCIDENT: { en: 'Road Accident', ne: 'सडक दुर्घटना' },
  STRUCTURAL_COLLAPSE: { en: 'Structural Collapse', ne: 'ढाँचा ढह्नु' },
  CHEMICAL_SPILL: { en: 'Chemical Spill', ne: 'रासायनिक स्राव' },
  RADIATION: { en: 'Radiation', ne: 'विकिरण' },
  AVALANCHE: { en: 'Avalanche', ne: 'हिमस्खलन' },
  GLACIAL_LAKE_OUTBURST: { en: 'Glacial Lake Outburst', ne: 'हिमताल बाहिरनिस्काशन' },
  OTHER: { en: 'Other', ne: 'अन्य' },
};

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUrgency, setFilterUrgency] = useState<UrgencyLevel | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<IncidentStatus | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const incidentsPerPage = 10;
  const [showFilters, setShowFilters] = useState(false);

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    setError(null);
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
      if (!response.ok) {
        throw new Error('Failed to fetch incidents');
      }
      const data = await response.json();
      setIncidents(data.incidents || []);
      setTotalPages(data.totalPages || 1);
      setTotalCount(data.totalCount || 0);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      console.error('Failed to fetch incidents:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, filterUrgency, filterStatus, filterCategory]);

  useEffect(() => {
    const loadIncidents = async () => {
      await fetchIncidents();
    };
    loadIncidents();
  }, [fetchIncidents]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (filter: 'urgency' | 'status' | 'category', value: string) => {
    if (filter === 'urgency') setFilterUrgency(value as UrgencyLevel | 'all');
    else if (filter === 'status') setFilterStatus(value as IncidentStatus | 'all');
    else setFilterCategory(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterUrgency('all');
    setFilterStatus('all');
    setFilterCategory('all');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || filterUrgency !== 'all' || filterStatus !== 'all' || filterCategory !== 'all';

  const t = {
    title: language === 'ne' ? 'घटना सूची' : 'Incident List',
    subtitle: language === 'ne' ? 'सबै रिपोर्ट गरिएका घटनाहरू ब्राउज गर्नुहोस्' : 'Browse all reported incidents',
    search: language === 'ne' ? 'खोज्नुहोस्' : 'Search',
    searchPlaceholder: language === 'ne' ? 'शीर्षक, विवरण, स्थानबाट खोज्नुहोस्...' : 'Search by title, description, location...',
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
    aiProcessing: language === 'ne' ? 'AI प्रक्रियामा' : 'AI Processing',
    aiComplete: language === 'ne' ? 'AI पूर्ण' : 'AI Complete',
    underVerification: language === 'ne' ? 'सत्यापनाधीन' : 'Under Verification',
    rejected: language === 'ne' ? 'अस्वीकृत' : 'Rejected',
    archived: language === 'ne' ? 'संग्रहित' : 'Archived',
    noIncidents: language === 'ne' ? 'कुनै घटना फेला परेन' : 'No incidents found',
    loading: language === 'ne' ? 'लोड हुँदै...' : 'Loading...',
    error: language === 'ne' ? 'घटनाहरू लोड गर्न असफल' : 'Failed to load incidents',
    retry: language === 'ne' ? 'पछाडि प्रयास गर्नुहोस्' : 'Try again',
    page: language === 'ne' ? 'पृष्ठ' : 'Page',
    of: language === 'ne' ? 'का' : 'of',
    previous: language === 'ne' ? 'अघिल्लो' : 'Previous',
    next: language === 'ne' ? 'अर्को' : 'Next',
    showing: language === 'ne' ? 'देखाइएको' : 'Showing',
    to: language === 'ne' ? 'सम्म' : 'to',
    ofTotal: language === 'ne' ? 'जम्मा' : 'of',
    results: language === 'ne' ? 'नतिजाहरू' : 'results',
    clearFilters: language === 'ne' ? 'फिल्टरहरू सफा गर्नुहोस्' : 'Clear filters',
    filters: language === 'ne' ? 'फिल्टरहरू' : 'Filters',
    showFilters: language === 'ne' ? 'फिल्टरहरू देखाउनुहोस्' : 'Show filters',
    hideFilters: language === 'ne' ? 'फिल्टरहरू लुकाउनुहोस्' : 'Hide filters',
    demoNotice: language === 'ne'
      ? 'डेमो डेटा: यो डेटा केवल प्रदर्शनका लागि हो। वास्तविक तथ्यांकहरू भिन्न हुन सक्छन्।'
      : 'Demo Data: This data is for demonstration purposes only. Actual statistics may differ.',
    verifiedBadge: language === 'ne' ? '✓ सत्यापित' : '✓ Verified',
    unverifiedBadge: language === 'ne' ? '⟳ असत्यापित' : '⟳ Unverified',
  };

  const statusOptions = [
    { value: 'all', label: t.all },
    { value: 'VERIFIED', label: t.verified },
    { value: 'PENDING', label: t.pending },
    { value: 'AI_PROCESSING', label: t.aiProcessing },
    { value: 'AI_COMPLETE', label: t.aiComplete },
    { value: 'UNDER_VERIFICATION', label: t.underVerification },
    { value: 'REJECTED', label: t.rejected },
    { value: 'ARCHIVED', label: t.archived },
  ];

  const categoryOptions = [
    { value: 'all', label: t.all },
    { value: 'EARTHQUAKE', label: HAZARD_LABELS.EARTHQUAKE[language === 'ne' ? 'ne' : 'en'] },
    { value: 'FLOOD', label: HAZARD_LABELS.FLOOD[language === 'ne' ? 'ne' : 'en'] },
    { value: 'LANDSLIDE', label: HAZARD_LABELS.LANDSLIDE[language === 'ne' ? 'ne' : 'en'] },
    { value: 'FIRE', label: HAZARD_LABELS.FIRE[language === 'ne' ? 'ne' : 'en'] },
    { value: 'STORM', label: HAZARD_LABELS.STORM[language === 'ne' ? 'ne' : 'en'] },
    { value: 'OTHER', label: HAZARD_LABELS.OTHER[language === 'ne' ? 'ne' : 'en'] },
  ];

  const urgencyOptions = [
    { value: 'all', label: t.all },
    { value: 'CRITICAL', label: t.critical },
    { value: 'HIGH', label: t.high },
    { value: 'MODERATE', label: t.moderate },
    { value: 'LOW', label: t.low },
  ];

  const startIndex = (currentPage - 1) * incidentsPerPage + 1;
  const endIndex = Math.min(currentPage * incidentsPerPage, totalCount);

  if (loading && incidents.length === 0) {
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
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.title}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
              </div>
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
                  aria-pressed={language === 'en'}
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
                  aria-pressed={language === 'ne'}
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
        <section className="mb-8" aria-labelledby="filters-heading">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            {/* Search Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="md:col-span-2 lg:col-span-2">
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.search}
                </label>
                <Input
                  id="search"
                  type="search"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full"
                  aria-describedby="search-hint"
                />
                <p id="search-hint" className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {language === 'ne' ? 'शीर्षक, विवरण, वा स्थान अनुसार खोज्नुहोस्' : 'Search by title, description, or location'}
                </p>
              </div>

              <div>
                <label htmlFor="filter-urgency" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.filterUrgency}
                </label>
                <Select
                  id="filter-urgency"
                  options={urgencyOptions.map(o => ({ value: o.value, label: language === 'ne' ? t[o.value === 'all' ? 'all' : o.value.toLowerCase() as keyof typeof t] : o.label }))}
                  value={filterUrgency}
                  onChange={(e) => handleFilterChange('urgency', e.target.value)}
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
                  options={statusOptions.map(o => ({ value: o.value, label: language === 'ne' ? o.label : o.label }))}
                  value={filterStatus}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  placeholder={t.all}
                  className="w-full"
                />
              </div>
            </div>

            {/* Additional Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="md:col-span-2 lg:col-span-1">
                <label htmlFor="filter-category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.filterCategory}
                </label>
                <Select
                  id="filter-category"
                  options={categoryOptions.map(o => ({ value: o.value, label: o.label }))}
                  value={filterCategory}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  placeholder={t.all}
                  className="w-full"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3 flex items-end gap-2">
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="flex-1 sm:flex-none">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    {t.clearFilters}
                  </Button>
                )}
              </div>
            </div>

            {/* Active Filters Chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700" role="status" aria-live="polite">
                {searchQuery && (
                  <Badge variant="default" className="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300" onClick={() => handleSearchChange('')}>
                    <span className="mr-1">{t.search}:</span>
                    <span className="font-medium">{searchQuery}</span>
                    <button className="ml-1.5 hover:opacity-70" aria-label={language === 'ne' ? 'खोज हटाउनुहोस्' : 'Remove search'}>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </Badge>
                )}
                {filterUrgency !== 'all' && (
                  <Badge variant="urgency" value={filterUrgency as UrgencyLevel} onClick={() => handleFilterChange('urgency', 'all')} />
                )}
                {filterStatus !== 'all' && (
                  <Badge variant="status" value={filterStatus as IncidentStatus} onClick={() => handleFilterChange('status', 'all')} />
                )}
                {filterCategory !== 'all' && (
                  <Badge variant="default" className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300" onClick={() => handleFilterChange('category', 'all')}>
                    {categoryOptions.find(o => o.value === filterCategory)?.label}
                    <button className="ml-1.5 hover:opacity-70" aria-label={language === 'ne' ? 'श्रेणी फिल्टर हटाउनुहोस्' : 'Remove category filter'}>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Results Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {totalCount > 0 ? (
              <>
                {t.showing} <span className="font-medium text-gray-900 dark:text-white">{startIndex}</span> {t.to}
                <span className="font-medium text-gray-900 dark:text-white">{endIndex}</span> {t.ofTotal}
                <span className="font-medium text-gray-900 dark:text-white">{totalCount}</span> {t.results}
              </>
            ) : (
              <span className="font-medium text-gray-900 dark:text-white">{t.noIncidents}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="default" className={clsx(
              'bg-success-50 dark:bg-success-900/30 text-success-700 dark:text-success-300',
              !hasActiveFilters && 'hidden'
            )}>
              {t.verifiedBadge}
            </Badge>
            <Badge variant="default" className={clsx(
              'bg-warning-50 dark:bg-warning-900/30 text-warning-700 dark:text-warning-300',
              !hasActiveFilters && 'hidden'
            )}>
              {t.unverifiedBadge}
            </Badge>
          </div>
        </div>

        {/* Incident List */}
        <section aria-label={t.title}>
          {error && (
            <div className="mb-6 p-4 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-xl" role="alert">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-danger-600 dark:text-danger-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-danger-800 dark:text-danger-200">{t.error}: {error}</p>
                <Button variant="ghost" size="sm" onClick={fetchIncidents} className="ml-auto">
                  {t.retry}
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-4" role="list" aria-label={language === 'ne' ? 'घटना सूची' : 'Incident list'}>
            {incidents.length === 0 && !loading && !error ? (
              <Card variant="elevated" padding="lg" className="text-center" role="status">
                <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{t.noIncidents}</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {hasActiveFilters
                    ? (language === 'ne' ? 'फिल्टरहरू समायोजन गर्नुहोस्' : 'Try adjusting your filters')
                    : (language === 'ne' ? 'नयाँ घटना रिपोर्ट गर्नुहोस्' : 'Report a new incident to get started')}
                </p>
                {hasActiveFilters && (
                  <Button variant="ghost" onClick={clearFilters} className="w-full sm:w-auto">
                    {t.clearFilters}
                  </Button>
                )}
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
            <nav className="flex items-center justify-center gap-2 mt-8" aria-label={language === 'ne' ? 'पृष्ठांकन' : 'Pagination'}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label={t.previous}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="sr-only">{t.previous}</span>
              </Button>
              <div className="flex items-center gap-1" role="group" aria-label={language === 'ne' ? 'पृष्ठ चयन' : 'Page selection'}>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? 'primary' : 'ghost'}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      aria-current={currentPage === pageNum ? 'page' : undefined}
                      aria-label={`${t.page} ${pageNum}`}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                aria-label={t.next}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="sr-only">{t.next}</span>
              </Button>
            </nav>
          )}
        </section>
      </main>
    </div>
  );
}