'use client';

import { Incident, HazardCategory, UrgencyLevel } from '@/types';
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
}

const hazardLabels: Record<HazardCategory, { en: string; ne: string }> = {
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

const urgencyLabels: Record<UrgencyLevel, { en: string; ne: string }> = {
  CRITICAL: { en: 'Critical', ne: 'अति गम्भीर' },
  HIGH: { en: 'High', ne: 'उच्च' },
  MODERATE: { en: 'Moderate', ne: 'मध्यम' },
  LOW: { en: 'Low', ne: 'कम' },
};

export function IncidentCard({
  incident,
  onClick,
  onVerify,
  onReject,
  showActions = false,
  language,
  isVerifying = false
}: IncidentCardProps) {
  const hazardLabel = hazardLabels[incident.hazardCategory];
  const urgencyLabel = urgencyLabels[incident.urgency];
  const occurredDate = new Date(incident.occurredAt).toLocaleDateString(language === 'ne' ? 'ne-NP' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Card
      variant="bordered"
      padding="md"
      className={clsx('transition-shadow hover:shadow-md cursor-pointer', onClick && 'hover:bg-gray-50 dark:hover:bg-gray-700/50')}
      onClick={onClick}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: `rgba(0,0,0,0.05)` }}>
          <span className="text-2xl" role="img" aria-label={hazardLabel[language === 'ne' ? 'ne' : 'en']}>
            {getHazardIcon(incident.hazardCategory)}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-gray-900 dark:text-gray-100 truncate pr-2">
              {incident.title}
            </h4>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="urgency" value={incident.urgency} />
              <Badge variant="status" value={incident.status} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <Badge variant="default" className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
              {hazardLabel[language === 'ne' ? 'ne' : 'en']}
            </Badge>
            {incident.verificationStatus && (
              <Badge variant="verification" value={incident.verificationStatus} />
            )}
          </div>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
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
            {incident.reporterName && (
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {incident.reporterName}
              </span>
            )}
          </div>

          {incident.aiAnalysis && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span>{language === 'ne' ? 'AI विश्लेषण पूर्ण' : 'AI Analysis Complete'}</span>
              </div>
              {incident.aiAnalysis.summary && (
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                  {language === 'ne' ? incident.aiAnalysis.summary.summaryNe : incident.aiAnalysis.summary.summaryEn}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {showActions && incident.status !== 'VERIFIED' && incident.status !== 'REJECTED' && (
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

function getHazardIcon(category: HazardCategory): string {
  const icons: Record<HazardCategory, string> = {
    EARTHQUAKE: '🌍',
    FLOOD: '🌊',
    LANDSLIDE: '🏔️',
    FIRE: '🔥',
    STORM: '🌪️',
    LIGHTNING: '⚡',
    THUNDERBOLT: '⚡',
    HAILSTORM: '🌨️',
    COLD_WAVE: '🧊',
    HEAT_WAVE: '☀️',
    DROUGHT: '🏜️',
    EPIDEMIC: '🦠',
    ANIMAL_ATTACK: '🐘',
    BOAT_CAPSIZE: '🚤',
    ROAD_ACCIDENT: '🚗',
    STRUCTURAL_COLLAPSE: '🏢',
    CHEMICAL_SPILL: '☣️',
    RADIATION: '☢️',
    AVALANCHE: '❄️',
    GLACIAL_LAKE_OUTBURST: '🏔️',
    OTHER: '⚠️',
  };
  return icons[category] || '⚠️';
}