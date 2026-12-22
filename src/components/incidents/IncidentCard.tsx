'use client';

import { Incident, HazardCategory, UrgencyLevel, IncidentStatus } from '@/types';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

interface IncidentCardProps {
  incident: Incident;
  onClick?: () => void;
  onVerify?: (incidentId: string, status: 'APPROVED' | 'REJECTED', notes?: string) => void;
  onReject?: () => void;
  showActions?: boolean;
  language: 'en' | 'ne';
  isVerifying?: boolean;
  onClose?: () => void;
  isDetailView?: boolean;
}

const urgencyLabels: Record<UrgencyLevel, { en: string; ne: string }> = {
  CRITICAL: { en: 'Critical', ne: 'अति गम्भीर' },
  HIGH: { en: 'High', ne: 'उच्च' },
  MODERATE: { en: 'Moderate', ne: 'मध्यम' },
  LOW: { en: 'Low', ne: 'कम' },
};

const statusLabels: Record<IncidentStatus, { en: string; ne: string }> = {
  PENDING: { en: 'Pending', ne: 'प्रतीक्षारत' },
  AI_PROCESSING: { en: 'AI Processing', ne: 'AI प्रक्रियाधीन' },
  AI_COMPLETE: { en: 'AI Complete', ne: 'AI पूर्ण' },
  UNDER_VERIFICATION: { en: 'Under Verification', ne: 'सत्यापनाधीन' },
  VERIFIED: { en: 'Verified', ne: 'सत्यापित' },
  REJECTED: { en: 'Rejected', ne: 'अस्वीकारित' },
  ARCHIVED: { en: 'Archived', ne: 'संग्रहित' },
};

const verificationLabels: Record<string, { en: string; ne: string }> = {
  PENDING: { en: 'Pending', ne: 'प्रतीक्षारत' },
  APPROVED: { en: 'Approved', ne: 'स्वीकृत' },
  REJECTED: { en: 'Rejected', ne: 'अस्वीकारित' },
  NEEDS_MORE_INFO: { en: 'Needs More Info', ne: 'थप जानकारी चाहिन्छ' },
};

export function IncidentCard({
  incident,
  onClick,
  onVerify,
  onReject,
  showActions = false,
  language,
  isVerifying = false,
  onClose,
  isDetailView = false
}: IncidentCardProps) {
  const urgencyLabel = urgencyLabels[incident.urgency];
  const statusLabel = statusLabels[incident.status];
  const verificationLabel = incident.verificationStatus ? verificationLabels[incident.verificationStatus] : null;
  const occurredDate = new Date(incident.occurredAt).toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const reportedDate = new Date(incident.reportedAt).toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const isUnverified = incident.status !== 'VERIFIED' && incident.status !== 'REJECTED' && incident.status !== 'ARCHIVED';
  const isVerified = incident.status === 'VERIFIED';

  // Urgency color classes for border accent
  const urgencyBorderColors: Record<UrgencyLevel, string> = {
    CRITICAL: 'border-l-4 border-danger-500 dark:border-danger-400',
    HIGH: 'border-l-4 border-warning-500 dark:border-warning-400',
    MODERATE: 'border-l-4 border-primary-500 dark:border-primary-400',
    LOW: 'border-l-4 border-success-500 dark:border-success-400',
  };

  // Urgency icon
  const urgencyIcons: Record<UrgencyLevel, React.ReactNode> = {
    CRITICAL: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" role="img" aria-label="Critical">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
    ),
    HIGH: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" role="img" aria-label="High">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    ),
    MODERATE: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" role="img" aria-label="Moderate">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
      </svg>
    ),
    LOW: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" role="img" aria-label="Low">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    ),
  };

  // Hazard icons with color coding
  const hazardIcons: Record<HazardCategory, { icon: React.ReactNode; color: string }> = {
    EARTHQUAKE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>, color: 'text-purple-600' },
    FLOOD: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>, color: 'text-blue-600' },
    LANDSLIDE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>, color: 'text-lime-600' },
    FIRE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>, color: 'text-red-600' },
    STORM: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>, color: 'text-indigo-600' },
    LIGHTNING: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>, color: 'text-amber-600' },
    THUNDERBOLT: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>, color: 'text-amber-600' },
    HAILSTORM: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" /></svg>, color: 'text-pink-600' },
    COLD_WAVE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7.5 15a2.25 2.25 0 114.5 0 2.25 2.25 0 01-4.5 0zM3.75 9a5.25 5.25 0 0110.5 0 2.25 2.25 0 01-4.5 0 5.25 5.25 0 01-10.5 0zM18 12a5.25 5.25 0 00-10.5 0 2.25 2.25 0 004.5 0 5.25 5.25 0 0010.5 0z" /></svg>, color: 'text-cyan-600' },
    HEAT_WAVE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>, color: 'text-orange-600' },
    DROUGHT: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" /></svg>, color: 'text-yellow-600' },
    EPIDEMIC: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>, color: 'text-teal-600' },
    ANIMAL_ATTACK: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>, color: 'text-rose-600' },
    BOAT_CAPSIZE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2 20h20M6 12v8m8-8v8m4-12V2a2 2 0 00-2-2H6a2 2 0 00-2 2v16" /></svg>, color: 'text-sky-600' },
    ROAD_ACCIDENT: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H9z" /></svg>, color: 'text-green-600' },
    STRUCTURAL_COLLAPSE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>, color: 'text-slate-600' },
    CHEMICAL_SPILL: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" /></svg>, color: 'text-purple-600' },
    RADIATION: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>, color: 'text-red-600' },
    AVALANCHE: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>, color: 'text-cyan-600' },
    GLACIAL_LAKE_OUTBURST: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>, color: 'text-cyan-600' },
    OTHER: { icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>, color: 'text-gray-600' },
  };

  const hazardIcon = hazardIcons[incident.hazardCategory] || hazardIcons.OTHER;
  const hazardLabel = hazardIcon.icon;
  const hazardColor = hazardIcon.color;

  return (
    <Card
      variant="bordered"
      padding={isDetailView ? 'lg' : 'md'}
      className={clsx(
        'transition-shadow hover:shadow-md',
        onClick && 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50',
        isUnverified && 'ring-2 ring-warning-200 dark:ring-warning-800',
        isVerified && 'ring-2 ring-success-200 dark:ring-success-800',
        urgencyBorderColors[incident.urgency],
        isDetailView && 'max-w-2xl'
      )}
      onClick={onClick}
    >
      {isDetailView && onClose && (
        <div className="flex justify-end mb-4">
          <Button variant="ghost" size="sm" onClick={onClose} aria-label={language === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className={clsx(
          'flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center',
          isUnverified ? 'bg-warning-50 dark:bg-warning-900/20' : 'bg-success-50 dark:bg-success-900/20',
          hazardColor.replace('text-', 'bg-').replace('600', '100').replace('dark:text-', 'dark:bg-').replace('400', '900/30')
        )}>
          <span className={clsx(hazardColor, 'dark:text-' + hazardColor.replace('text-', '').replace('600', '400').replace('500', '400'))} role="img" aria-label={incident.hazardCategory}>
            {hazardLabel}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate pr-2">
                {incident.title}
              </h4>
              {isDetailView && (
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  ID: {incident.id}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="flex items-center gap-1.5">
                {urgencyIcons[incident.urgency]}
                <Badge variant="urgency" value={incident.urgency} />
              </div>
              <Badge variant="status" value={incident.status} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Badge variant="default" className={clsx('bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300', hazardColor)}>
              {incident.hazardCategory}
            </Badge>
            {incident.verificationStatus && (
              <Badge variant="verification" value={incident.verificationStatus} />
            )}
          </div>

          <p className={clsx('mt-2 text-sm', isDetailView ? 'text-gray-700 dark:text-gray-300' : 'text-gray-600 dark:text-gray-400', isDetailView ? '' : 'line-clamp-2')}>
            {incident.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {incident.locationName}
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {occurredDate}
            </span>
            {isDetailView && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Reported: {reportedDate}
              </span>
            )}
            {incident.reporterName && !isDetailView && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {incident.reporterName}
              </span>
            )}
          </div>

          {isDetailView && incident.reporterName && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Reporter</p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">{incident.reporterName}</p>
                </div>
                {incident.reporterPhone && (
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Phone</p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{incident.reporterPhone}</p>
                  </div>
                )}
                {incident.reporterEmail && (
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Email</p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">{incident.reporterEmail}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {incident.aiAnalysis && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span>{language === 'ne' ? 'AI विश्लेषण पूर्ण' : 'AI Analysis Complete'}</span>
              </div>
              {incident.aiAnalysis.summary && (
                <p className={clsx('mt-1 text-sm', isDetailView ? 'text-gray-700 dark:text-gray-300' : 'text-gray-600 dark:text-gray-400', isDetailView ? '' : 'line-clamp-2')}>
                  {language === 'ne' ? incident.aiAnalysis.summary.summaryNe : incident.aiAnalysis.summary.summaryEn}
                </p>
              )}
              {isDetailView && incident.aiAnalysis.triage && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Triage Priority:</span>
                    <Badge variant="urgency" value={incident.aiAnalysis.triage.priority} />
                  </div>
                  {incident.aiAnalysis.triage.recommendedActions.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Recommended Actions:</p>
                      <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
                        {incident.aiAnalysis.triage.recommendedActions.map((action, idx) => (
                          <li key={idx}>{action.action} ({action.urgency})</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {incident.aiAnalysis.triage.riskFactors.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Risk Factors:</p>
                      <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
                        {incident.aiAnalysis.triage.riskFactors.map((factor, idx) => (
                          <li key={idx}>{factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {isDetailView && incident.verificationNotes && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Verification Notes:</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{incident.verificationNotes}</p>
            </div>
          )}
        </div>
      </div>

      {showActions && incident.status !== 'VERIFIED' && incident.status !== 'REJECTED' && incident.status !== 'ARCHIVED' && (
        <CardFooter className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <div className="flex gap-2 w-full">
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              disabled={isVerifying}
              onClick={(e) => { e.stopPropagation(); onVerify?.(incident.id, 'APPROVED'); }}
            >
              {isVerifying ? (language === 'ne' ? 'सत्यापन गर्दै...' : 'Verifying...') : (language === 'ne' ? 'सत्यापन गर्नुहोस्' : 'Verify')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              className="flex-1"
              disabled={isVerifying}
              onClick={(e) => { e.stopPropagation(); onVerify?.(incident.id, 'REJECTED'); }}
            >
              {language === 'ne' ? 'अस्वीकार गर्नुहोस्' : 'Reject'}
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}