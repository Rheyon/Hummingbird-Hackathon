// Supabase Data Access Layer for JEEVAN
// Replaces file-based persistence with PostgreSQL via Supabase
// Maintains the same API as src/lib/data.ts for backward compatibility

import { Incident, HazardCategory, IncidentStatus, UrgencyLevel, DashboardStats, Language } from '@/types';
import { supabaseAdmin, supabasePublic } from './server';

// Re-export Incident type for consumers
export type { Incident };

// Table name
const INCIDENTS_TABLE = 'incidents';

// PUBLIC SERIALIZER - Excludes PII (reporterName, reporterPhone, reporterEmail)
// Used for all public-facing API responses
function rowToPublicIncident(row: any): Incident {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    hazardCategory: row.hazard_category,
    severity: row.severity,
    status: row.status,
    urgency: row.urgency,
    latitude: row.latitude,
    longitude: row.longitude,
    locationName: row.location_name,
    province: row.province,
    district: row.district,
    localLevel: row.local_level,
    wardNumber: row.ward_number,
    // PII fields EXCLUDED - never exposed via public API (use empty strings to satisfy Incident type)
    reporterName: '',
    reporterPhone: '',
    reporterEmail: '',
    imageUrl: row.image_url,
    occurredAt: row.occurred_at,
    reportedAt: row.reported_at,
    updatedAt: row.updated_at,
    verifiedAt: row.verified_at,
    verificationStatus: row.verification_status,
    verificationNotes: row.verification_notes,
    aiAnalysis: row.ai_analysis,
    aiProcessedAt: row.ai_processed_at,
  };
}

// ADMIN SERIALIZER - Includes ALL fields including PII
// Used only for admin-authorized operations
function rowToAdminIncident(row: any): Incident {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    hazardCategory: row.hazard_category,
    severity: row.severity,
    status: row.status,
    urgency: row.urgency,
    latitude: row.latitude,
    longitude: row.longitude,
    locationName: row.location_name,
    province: row.province,
    district: row.district,
    localLevel: row.local_level,
    wardNumber: row.ward_number,
    reporterName: row.reporter_name,
    reporterPhone: row.reporter_phone,
    reporterEmail: row.reporter_email,
    imageUrl: row.image_url,
    occurredAt: row.occurred_at,
    reportedAt: row.reported_at,
    updatedAt: row.updated_at,
    verifiedAt: row.verified_at,
    verificationStatus: row.verification_status,
    verificationNotes: row.verification_notes,
    aiAnalysis: row.ai_analysis,
    aiProcessedAt: row.ai_processed_at,
  };
}

// Explicit column selection for PUBLIC queries - EXCLUDES PII columns
const PUBLIC_INCIDENT_COLUMNS = `
  id,
  title,
  description,
  hazard_category,
  severity,
  status,
  urgency,
  latitude,
  longitude,
  location_name,
  province,
  district,
  local_level,
  ward_number,
  image_url,
  occurred_at,
  reported_at,
  updated_at,
  verified_at,
  verification_status,
  verification_notes,
  ai_analysis,
  ai_processed_at
`.trim();

// Explicit column selection for ADMIN queries - INCLUDES ALL columns including PII
const ADMIN_INCIDENT_COLUMNS = `
  id,
  title,
  description,
  hazard_category,
  severity,
  status,
  urgency,
  latitude,
  longitude,
  location_name,
  province,
  district,
  local_level,
  ward_number,
  reporter_name,
  reporter_phone,
  reporter_email,
  image_url,
  occurred_at,
  reported_at,
  updated_at,
  verified_at,
  verification_status,
  verification_notes,
  ai_analysis,
  ai_processed_at
`.trim();

// Convert Incident type to database row
function incidentToRow(incident: Incident): any {
  return {
    id: incident.id,
    title: incident.title,
    description: incident.description,
    hazard_category: incident.hazardCategory,
    severity: incident.severity,
    status: incident.status,
    urgency: incident.urgency,
    latitude: incident.latitude,
    longitude: incident.longitude,
    location_name: incident.locationName,
    province: incident.province,
    district: incident.district,
    local_level: incident.localLevel,
    ward_number: incident.wardNumber,
    reporter_name: incident.reporterName,
    reporter_phone: incident.reporterPhone,
    reporter_email: incident.reporterEmail,
    image_url: incident.imageUrl,
    occurred_at: incident.occurredAt,
    reported_at: incident.reportedAt,
    updated_at: incident.updatedAt || new Date().toISOString(),
    verified_at: incident.verifiedAt,
    verification_status: incident.verificationStatus,
    verification_notes: incident.verificationNotes,
    ai_analysis: incident.aiAnalysis,
    ai_processed_at: incident.aiProcessedAt,
  };
}

// PUBLIC READ OPERATIONS (uses anon key, respects RLS)
// All public functions use explicit column selection (EXCLUDES PII) and public serializer
export async function getAllIncidentsPublic(): Promise<Incident[]> {
  const { data, error } = await supabasePublic
    .from(INCIDENTS_TABLE)
    .select(PUBLIC_INCIDENT_COLUMNS)
    .order('reported_at', { ascending: false });

  if (error) {
    console.error('Error fetching incidents (public):', error);
    throw new Error(`Failed to fetch incidents: ${error.message}`);
  }

  return (data || []).map(rowToPublicIncident);
}

export async function getIncidentByIdPublic(id: string): Promise<Incident | undefined> {
  const { data, error } = await supabasePublic
    .from(INCIDENTS_TABLE)
    .select(PUBLIC_INCIDENT_COLUMNS)
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return undefined; // Not found
    }
    console.error('Error fetching incident (public):', error);
    throw new Error(`Failed to fetch incident: ${error.message}`);
  }

  return data ? rowToPublicIncident(data) : undefined;
}

export async function filterIncidentsPublic(filters: {
  hazardCategory?: HazardCategory;
  urgency?: UrgencyLevel;
  status?: IncidentStatus | IncidentStatus[];
  province?: string;
  district?: string;
}): Promise<Incident[]> {
  let query = supabasePublic.from(INCIDENTS_TABLE).select(PUBLIC_INCIDENT_COLUMNS);

  if (filters.hazardCategory) {
    query = query.eq('hazard_category', filters.hazardCategory);
  }
  if (filters.urgency) {
    query = query.eq('urgency', filters.urgency);
  }
  if (filters.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
    query = query.in('status', statuses);
  }
  if (filters.province) {
    query = query.eq('province', filters.province);
  }
  if (filters.district) {
    query = query.eq('district', filters.district);
  }

  query = query.order('reported_at', { ascending: false });

  const { data, error } = await query;

  if (error) {
    console.error('Error filtering incidents (public):', error);
    throw new Error(`Failed to filter incidents: ${error.message}`);
  }

  return (data || []).map(rowToPublicIncident);
}

export async function getDashboardStatsPublic(): Promise<DashboardStats> {
  // Public stats only expose verified incident counts
  const [
    { count: totalIncidents, error: totalError },
    { count: pendingVerification, error: pendingError },
    { count: verified, error: verifiedError },
    { count: critical, error: criticalError },
    { count: high, error: highError },
    { count: moderate, error: moderateError },
    { count: low, error: lowError },
    { data: byHazardData, error: byHazardError },
    { data: byProvinceData, error: byProvinceError },
  ] = await Promise.all([
    supabasePublic.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'VERIFIED'),
    supabasePublic.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'PENDING').eq('status', 'AI_PROCESSING').eq('status', 'AI_COMPLETE'), // Always 0 for public
    supabasePublic.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'VERIFIED'),
    supabasePublic.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'VERIFIED').eq('urgency', 'CRITICAL'),
    supabasePublic.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'VERIFIED').eq('urgency', 'HIGH'),
    supabasePublic.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'VERIFIED').eq('urgency', 'MODERATE'),
    supabasePublic.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'VERIFIED').eq('urgency', 'LOW'),
    supabasePublic.from(INCIDENTS_TABLE).select('hazard_category').eq('status', 'VERIFIED'),
    supabasePublic.from(INCIDENTS_TABLE).select('province').eq('status', 'VERIFIED'),
  ]);

  const errors = [totalError, pendingError, verifiedError, criticalError, highError, moderateError, lowError, byHazardError, byProvinceError].filter(Boolean);
  if (errors.length > 0) {
    console.error('Error fetching public stats:', errors);
    throw new Error(`Failed to fetch stats: ${errors.map(e => e?.message).join(', ')}`);
  }

  const byHazard: Record<HazardCategory, number> = {} as Record<HazardCategory, number>;
  for (const row of byHazardData || []) {
    const hazardCat = row.hazard_category as HazardCategory;
    byHazard[hazardCat] = (byHazard[hazardCat] || 0) + 1;
  }

  const byProvince: Record<string, number> = {};
  for (const row of byProvinceData || []) {
    byProvince[row.province] = (byProvince[row.province] || 0) + 1;
  }

  return {
    totalIncidents: totalIncidents || 0,
    pendingVerification: 0, // Never expose unverified counts publicly
    verified: verified || 0,
    critical: critical || 0,
    high: high || 0,
    moderate: moderate || 0,
    low: low || 0,
    byHazard,
    byProvince,
  };
}

// ADMIN WRITE OPERATIONS (uses service role, bypasses RLS)
export async function getAllIncidents(): Promise<Incident[]> {
  const { data, error } = await supabaseAdmin
    .from(INCIDENTS_TABLE)
    .select('*')
    .order('reported_at', { ascending: false });

  if (error) {
    console.error('Error fetching incidents:', error);
    throw new Error(`Failed to fetch incidents: ${error.message}`);
  }

  return (data || []).map(rowToAdminIncident);
}

export async function getIncidentById(id: string): Promise<Incident | undefined> {
  const { data, error } = await supabaseAdmin
    .from(INCIDENTS_TABLE)
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return undefined; // Not found
    }
    console.error('Error fetching incident:', error);
    throw new Error(`Failed to fetch incident: ${error.message}`);
  }

  return data ? rowToAdminIncident(data) : undefined;
}

export async function createIncident(incident: Omit<Incident, 'id' | 'reportedAt' | 'updatedAt' | 'status'> & { status?: IncidentStatus }): Promise<Incident> {
  const newIncident: Incident = {
    ...incident,
    id: `inc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    reportedAt: new Date().toISOString(),
    status: incident.status || 'PENDING',
    updatedAt: new Date().toISOString(),
  };

  const { data, error } = await supabaseAdmin
    .from(INCIDENTS_TABLE)
    .insert(incidentToRow(newIncident))
    .select()
    .single();

  if (error) {
    console.error('Error creating incident:', error);
    throw new Error(`Failed to create incident: ${error.message}`);
  }

  return rowToAdminIncident(data);
}

export async function updateIncident(id: string, updates: Partial<Incident>): Promise<Incident | null> {
  const updateData = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  // Map camelCase to snake_case for database
  const dbUpdates: Record<string, any> = {};
  if (updateData.title !== undefined) dbUpdates.title = updateData.title;
  if (updateData.description !== undefined) dbUpdates.description = updateData.description;
  if (updateData.hazardCategory !== undefined) dbUpdates.hazard_category = updateData.hazardCategory;
  if (updateData.severity !== undefined) dbUpdates.severity = updateData.severity;
  if (updateData.status !== undefined) dbUpdates.status = updateData.status;
  if (updateData.urgency !== undefined) dbUpdates.urgency = updateData.urgency;
  if (updateData.latitude !== undefined) dbUpdates.latitude = updateData.latitude;
  if (updateData.longitude !== undefined) dbUpdates.longitude = updateData.longitude;
  if (updateData.locationName !== undefined) dbUpdates.location_name = updateData.locationName;
  if (updateData.province !== undefined) dbUpdates.province = updateData.province;
  if (updateData.district !== undefined) dbUpdates.district = updateData.district;
  if (updateData.localLevel !== undefined) dbUpdates.local_level = updateData.localLevel;
  if (updateData.wardNumber !== undefined) dbUpdates.ward_number = updateData.wardNumber;
  if (updateData.reporterName !== undefined) dbUpdates.reporter_name = updateData.reporterName;
  if (updateData.reporterPhone !== undefined) dbUpdates.reporter_phone = updateData.reporterPhone;
  if (updateData.reporterEmail !== undefined) dbUpdates.reporter_email = updateData.reporterEmail;
  if (updateData.imageUrl !== undefined) dbUpdates.image_url = updateData.imageUrl;
  if (updateData.occurredAt !== undefined) dbUpdates.occurred_at = updateData.occurredAt;
  if (updateData.verifiedAt !== undefined) dbUpdates.verified_at = updateData.verifiedAt;
  if (updateData.verificationStatus !== undefined) dbUpdates.verification_status = updateData.verificationStatus;
  if (updateData.verificationNotes !== undefined) dbUpdates.verification_notes = updateData.verificationNotes;
  if (updateData.aiAnalysis !== undefined) dbUpdates.ai_analysis = updateData.aiAnalysis;
  if (updateData.aiProcessedAt !== undefined) dbUpdates.ai_processed_at = updateData.aiProcessedAt;
  dbUpdates.updated_at = updateData.updated_at;

  const { data, error } = await supabaseAdmin
    .from(INCIDENTS_TABLE)
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    console.error('Error updating incident:', error);
    throw new Error(`Failed to update incident: ${error.message}`);
  }

  return data ? rowToAdminIncident(data) : null;
}

export async function deleteIncident(id: string): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from(INCIDENTS_TABLE)
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting incident:', error);
    throw new Error(`Failed to delete incident: ${error.message}`);
  }

  return true;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  // Use PostgreSQL-side aggregation for better performance
  // Execute multiple count queries in parallel
  const [
    { count: totalIncidents, error: totalError },
    { count: pendingVerification, error: pendingError },
    { count: verified, error: verifiedError },
    { count: critical, error: criticalError },
    { count: high, error: highError },
    { count: moderate, error: moderateError },
    { count: low, error: lowError },
    { data: byHazardData, error: byHazardError },
    { data: byProvinceData, error: byProvinceError },
  ] = await Promise.all([
    supabaseAdmin.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }),
    supabaseAdmin.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).in('status', ['PENDING', 'AI_PROCESSING', 'AI_COMPLETE']),
    supabaseAdmin.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('status', 'VERIFIED'),
    supabaseAdmin.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('urgency', 'CRITICAL'),
    supabaseAdmin.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('urgency', 'HIGH'),
    supabaseAdmin.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('urgency', 'MODERATE'),
    supabaseAdmin.from(INCIDENTS_TABLE).select('*', { count: 'exact', head: true }).eq('urgency', 'LOW'),
    supabaseAdmin.from(INCIDENTS_TABLE).select('hazard_category'),
    supabaseAdmin.from(INCIDENTS_TABLE).select('province'),
  ]);

  // Check for errors
  const errors = [totalError, pendingError, verifiedError, criticalError, highError, moderateError, lowError, byHazardError, byProvinceError].filter(Boolean);
  if (errors.length > 0) {
    console.error('Error fetching stats:', errors);
    throw new Error(`Failed to fetch stats: ${errors.map(e => e?.message).join(', ')}`);
  }

  // Aggregate by hazard category
  const byHazard: Record<HazardCategory, number> = {} as Record<HazardCategory, number>;
  for (const row of byHazardData || []) {
    const hazardCat = row.hazard_category as HazardCategory;
    byHazard[hazardCat] = (byHazard[hazardCat] || 0) + 1;
  }

  // Aggregate by province
  const byProvince: Record<string, number> = {};
  for (const row of byProvinceData || []) {
    byProvince[row.province] = (byProvince[row.province] || 0) + 1;
  }

  return {
    totalIncidents: totalIncidents || 0,
    pendingVerification: pendingVerification || 0,
    verified: verified || 0,
    critical: critical || 0,
    high: high || 0,
    moderate: moderate || 0,
    low: low || 0,
    byHazard,
    byProvince,
  };
}

export async function filterIncidents(filters: {
  hazardCategory?: HazardCategory;
  urgency?: UrgencyLevel;
  status?: IncidentStatus | IncidentStatus[];
  province?: string;
  district?: string;
}): Promise<Incident[]> {
  let query = supabaseAdmin.from(INCIDENTS_TABLE).select('*');

  if (filters.hazardCategory) {
    query = query.eq('hazard_category', filters.hazardCategory);
  }
  if (filters.urgency) {
    query = query.eq('urgency', filters.urgency);
  }
  if (filters.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
    query = query.in('status', statuses);
  }
  if (filters.province) {
    query = query.eq('province', filters.province);
  }
  if (filters.district) {
    query = query.eq('district', filters.district);
  }

  query = query.order('reported_at', { ascending: false });

  const { data, error } = await query;

  if (error) {
    console.error('Error filtering incidents:', error);
    throw new Error(`Failed to filter incidents: ${error.message}`);
  }

  return (data || []).map(rowToAdminIncident);
}

// Batch insert for migration - with duplicate detection and ON CONFLICT handling
export async function batchInsertIncidents(incidents: Incident[]): Promise<{ inserted: number; skipped: number; errors: string[] }> {
  const rows = incidents.map(incidentToRow);
  const errors: string[] = [];
  let inserted = 0;
  let skipped = 0;

  // First, check for existing IDs to prevent duplicates
  const incidentIds = rows.map(r => r.id);
  const { data: existingRows, error: existingError } = await supabaseAdmin
    .from(INCIDENTS_TABLE)
    .select('id')
    .in('id', incidentIds);

  if (existingError) {
    errors.push(`Failed to check existing incidents: ${existingError.message}`);
    // Continue anyway - ON CONFLICT will handle duplicates at insert time
  }

  const existingIds = new Set(existingRows?.map(r => r.id) || []);

  // Insert in batches of 100 to avoid payload limits
  const batchSize = 100;
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);

    // Filter out already-existing IDs in this batch
    const newRows = batch.filter(r => !existingIds.has(r.id));
    const skippedInBatch = batch.length - newRows.length;
    skipped += skippedInBatch;

    if (newRows.length === 0) {
      continue; // All incidents in this batch already exist
    }

    // Use ON CONFLICT DO NOTHING to safely handle any race conditions
    const { error } = await supabaseAdmin
      .from(INCIDENTS_TABLE)
      .upsert(newRows, { onConflict: 'id', ignoreDuplicates: true });

    if (error) {
      errors.push(`Batch ${i / batchSize + 1}: ${error.message}`);
    } else {
      inserted += newRows.length;
      // Track newly inserted IDs to avoid double-counting if re-run
      newRows.forEach(r => existingIds.add(r.id));
    }
  }

  return { inserted, skipped, errors };
}

// Check which incident IDs already exist in the database
export async function checkExistingIncidentIds(ids: string[]): Promise<Set<string>> {
  const { data, error } = await supabaseAdmin
    .from(INCIDENTS_TABLE)
    .select('id')
    .in('id', ids);

  if (error) {
    console.error('Error checking existing incident IDs:', error);
    throw new Error(`Failed to check existing incidents: ${error.message}`);
  }

  return new Set(data?.map(r => r.id) || []);
}

