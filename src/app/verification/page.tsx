'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useCallback } from 'react';
import { Incident, Language } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { IncidentCard } from '@/components/incidents/IncidentCard';
import { clsx } from 'clsx';

export default function VerificationPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [verifying, setVerifying] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'PENDING' | 'UNDER_VERIFICATION' | 'AI_PROCESSING'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const incidentsPerPage = 10;

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: incidentsPerPage.toString(),
      });

      let statusFilter = '';
      if (filterStatus === 'all') {
        statusFilter = 'PENDING,UNDER_VERIFICATION,AI_PROCESSING';
      } else {
        statusFilter = filterStatus;
      }
      params.append('status', statusFilter);

      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/incidents?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch incidents');
      }
      const data = await response.json();
      const incidentsData = Array.isArray(data.incidents) ? data.incidents : (data.incidents || []);
      setIncidents(incidentsData);
      setTotalPages(data.totalPages || 1);
      setTotalCount(data.totalCount || 0);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      console.error('Failed to fetch incidents:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, filterStatus]);

  useEffect(() => {
    const loadIncidents = async () => {
      await fetchIncidents();
    };
    loadIncidents();
  }, [fetchIncidents]);

  const handleVerify = async (incidentId: string, status: 'APPROVED' | 'REJECTED', notes?: string) => {
    setVerifying(incidentId);
    try {
      const mappedStatus = status === 'APPROVED' ? 'VERIFIED' : 'REJECTED';
      const response = await fetch(`/api/incidents/${incidentId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: mappedStatus, notes }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Verification failed');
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

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (value: 'all' | 'PENDING' | 'UNDER_VERIFICATION' | 'AI_PROCESSING') => {
    setFilterStatus(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterStatus('all');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || filterStatus !== 'all';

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
    search: language === 'ne' ? 'खोज्नुहोस्' : 'Search',
    searchPlaceholder: language === 'ne' ? 'शीर्षक, विवरण, स्थानबाट खोज्नुहोस्...' : 'Search by title, description, location...',
    filterStatus: language === 'ne' ? 'स्थिति' : 'Status',
    all: language === 'ne' ? 'सबै' : 'All',
    clearFilters: language === 'ne' ? 'फिल्टरहरू सफा गर्नुहोस्' : 'Clear filters',
    page: language === 'ne' ? 'पृष्ठ' : 'Page',
    of: language === 'ne' ? 'का' : 'of',
    previous: language === 'ne' ? 'अघिल्लो' : 'Previous',
    next: language === 'ne' ? 'अर्को' : 'Next',
    showing: language === 'ne' ? 'देखाइएको' : 'Showing',
    to: language === 'ne' ? 'सम्म' : 'to',
    ofTotal: language === 'ne' ? 'जम्मा' : 'of',
    results: language === 'ne' ? 'नतिजाहरू' : 'results',
    error: language === 'ne' ? 'घटनाहरू लोड गर्न असफल' : 'Failed to load incidents',
    retry: language === 'ne' ? 'पछाडि प्रयास गर्नुहोस्' : 'Try again',
    verifiedCount: language === 'ne' ? 'सत्यापित' : 'Verified',
    rejectedCount: language === 'ne' ? 'अस्वीकृत' : 'Rejected',
    actions: language === 'ne' ? 'कार्यहरू' : 'Actions',
  };

  const statusOptions = [
    { value: 'all', label: t.all },
    { value: 'PENDING', label: t.pendingReview },
    { value: 'UNDER_VERIFICATION', label: t.underVerification },
    { value: 'AI_PROCESSING', label: t.aiProcessing },
  ];

  const pendingIncidents = incidents.filter(i =>
    i.status === 'PENDING' || i.status === 'UNDER_VERIFICATION' || i.status === 'AI_PROCESSING'
  );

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
        {/* Stats Summary */}
        <section className="mb-8" aria-label={language === 'ne' ? 'सत्यापन तथ्यांक' : 'Verification statistics'}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

            <Card variant="elevated" padding="md" className="border-l-4 border-success-500">
              <CardContent className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 dark:bg-success-900/30 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {incidents.filter(i => i.status === 'VERIFIED').length}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{t.verifiedCount}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Search and Filter */}
        <section className="mb-8" aria-labelledby="verification-filters-heading">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 id="verification-filters-heading" className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {t.search} & {t.filterStatus}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div className="md:col-span-2 lg:col-span-2">
                <label htmlFor="verification-search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.search}
                </label>
                <Input
                  id="verification-search"
                  type="search"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="verification-filter-status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t.filterStatus}
                </label>
                <Select
                  id="verification-filter-status"
                  options={statusOptions.map(o => ({ value: o.value, label: o.label }))}
                  value={filterStatus}
                  onChange={(e) => handleFilterChange(e.target.value as 'all' | 'PENDING' | 'UNDER_VERIFICATION' | 'AI_PROCESSING')}
                  placeholder={t.all}
                  className="w-full"
                />
              </div>

              <div className="flex items-end">
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="w-full sm:w-auto">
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
                {filterStatus !== 'all' && (
                  <Badge
                    variant="status"
                    value={filterStatus as 'PENDING' | 'UNDER_VERIFICATION' | 'AI_PROCESSING'}
                    onClick={() => handleFilterChange('all')}
                  />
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
        </div>

        {/* Incident List */}
        <section aria-label={language === 'ne' ? 'सत्यापनका लागि घटनाहरू' : 'Incidents for verification'}>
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
            {pendingIncidents.length === 0 && !loading && !error ? (
              <Card variant="elevated" padding="lg" className="text-center" role="status">
                <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{t.noIncidents}</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {hasActiveFilters
                    ? (language === 'ne' ? 'फिल्टरहरू समायोजन गर्नुहोस्' : 'Try adjusting your filters')
                    : (language === 'ne' ? 'सबै घटनाहरू सत्यापित भएका छन्' : 'All incidents have been verified')}
                </p>
                {hasActiveFilters && (
                  <Button variant="ghost" onClick={clearFilters} className="w-full sm:w-auto">
                    {t.clearFilters}
                  </Button>
                )}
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

      {/* Verification Modal */}
      {selectedIncident && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setSelectedIncident(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="verification-modal-title"
        >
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
              isDetailView={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}