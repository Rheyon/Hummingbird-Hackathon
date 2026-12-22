'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { UrgencyLevel, VerificationStatus, IncidentStatus } from '@/types';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'urgency' | 'status' | 'verification';
  value?: UrgencyLevel | IncidentStatus | VerificationStatus;
}

const urgencyColors: Record<UrgencyLevel, string> = {
  CRITICAL: 'bg-danger-100 text-danger-800 dark:bg-danger-900/30 dark:text-danger-300',
  HIGH: 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-300',
  MODERATE: 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300',
  LOW: 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300',
};

const statusColors: Record<IncidentStatus, string> = {
  PENDING: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  AI_PROCESSING: 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300',
  AI_COMPLETE: 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300',
  UNDER_VERIFICATION: 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-300',
  VERIFIED: 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300',
  REJECTED: 'bg-danger-100 text-danger-800 dark:bg-danger-900/30 dark:text-danger-300',
  ARCHIVED: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
};

const verificationColors: Record<VerificationStatus, string> = {
  PENDING: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  APPROVED: 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300',
  REJECTED: 'bg-danger-100 text-danger-800 dark:bg-danger-900/30 dark:text-danger-300',
  NEEDS_MORE_INFO: 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-300',
};

const urgencyLabels: Record<UrgencyLevel, string> = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MODERATE: 'Moderate',
  LOW: 'Low',
};

const statusLabels: Record<IncidentStatus, string> = {
  PENDING: 'Pending',
  AI_PROCESSING: 'AI Processing',
  AI_COMPLETE: 'AI Complete',
  UNDER_VERIFICATION: 'Under Verification',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
  ARCHIVED: 'Archived',
};

const verificationLabels: Record<VerificationStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  NEEDS_MORE_INFO: 'Needs More Info',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', value, children, ...props }, ref) => {
    let colorClass = '';
    let label = children;

    if (variant === 'urgency' && value) {
      colorClass = urgencyColors[value as UrgencyLevel];
      label = children || urgencyLabels[value as UrgencyLevel];
    } else if (variant === 'status' && value) {
      colorClass = statusColors[value as IncidentStatus];
      label = children || statusLabels[value as IncidentStatus];
    } else if (variant === 'verification' && value) {
      colorClass = verificationColors[value as VerificationStatus];
      label = children || verificationLabels[value as VerificationStatus];
    } else {
      colorClass = 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }

    return (
      <span
        ref={ref}
        className={clsx(
          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
          colorClass,
          className
        )}
        {...props}
      >
        {label}
      </span>
    );
  }
);

Badge.displayName = 'Badge';