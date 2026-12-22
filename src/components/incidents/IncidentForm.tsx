'use client';

import { useState, useCallback } from 'react';
import { HazardCategory, UrgencyLevel, Language, IncidentFormData } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';

interface IncidentFormProps {
  onSubmit: (data: IncidentFormData) => Promise<void>;
  onCancel?: () => void;
  language: Language;
  isLoading?: boolean;
}

const REQUIRED_FIELDS: (keyof IncidentFormData)[] = [
  'title',
  'description',
  'hazardCategory',
  'severity',
  'urgency',
  'latitude',
  'longitude',
  'locationName',
  'province',
  'district',
  'occurredAt',
];

const HAZARD_CATEGORIES: { value: HazardCategory; labelEn: string; labelNe: string }[] = [
  { value: 'EARTHQUAKE', labelEn: 'Earthquake', labelNe: 'भूकम्प' },
  { value: 'FLOOD', labelEn: 'Flood', labelNe: 'बाढ' },
  { value: 'LANDSLIDE', labelEn: 'Landslide', labelNe: 'पहिरो' },
  { value: 'FIRE', labelEn: 'Fire', labelNe: 'आगो' },
  { value: 'STORM', labelEn: 'Storm', labelNe: 'आँधी/तुफान' },
  { value: 'LIGHTNING', labelEn: 'Lightning', labelNe: 'बिजुली चम्का' },
  { value: 'HAILSTORM', labelEn: 'Hailstorm', labelNe: 'असिना' },
  { value: 'COLD_WAVE', labelEn: 'Cold Wave', labelNe: 'शीतलहर' },
  { value: 'HEAT_WAVE', labelEn: 'Heat Wave', labelNe: 'घाम्पात' },
  { value: 'DROUGHT', labelEn: 'Drought', labelNe: 'सूखा' },
  { value: 'EPIDEMIC', labelEn: 'Epidemic', labelNe: 'महामारी' },
  { value: 'ANIMAL_ATTACK', labelEn: 'Animal Attack', labelNe: 'जन्तु आक्रमण' },
  { value: 'BOAT_CAPSIZE', labelEn: 'Boat Capsize', labelNe: 'डुन्गा डुब्नु' },
  { value: 'ROAD_ACCIDENT', labelEn: 'Road Accident', labelNe: 'सडक दुर्घटना' },
  { value: 'STRUCTURAL_COLLAPSE', labelEn: 'Structural Collapse', labelNe: 'संरचनात्मक ढह' },
  { value: 'CHEMICAL_SPILL', labelEn: 'Chemical Spill', labelNe: 'रासायनिक रिसाव' },
  { value: 'RADIATION', labelEn: 'Radiation', labelNe: 'विकिरण' },
  { value: 'AVALANCHE', labelEn: 'Avalanche', labelNe: 'हिमस्खलन' },
  { value: 'GLACIAL_LAKE_OUTBURST', labelEn: 'Glacial Lake Outburst', labelNe: 'हिमताल बाहिरनिस्काशन' },
  { value: 'OTHER', labelEn: 'Other', labelNe: 'अन्य' },
];

const PROVINCES = [
  { value: 'Koshi', labelEn: 'Koshi', labelNe: 'कोशी' },
  { value: 'Madhesh', labelEn: 'Madhesh', labelNe: 'मधेश' },
  { value: 'Bagmati', labelEn: 'Bagmati', labelNe: 'बागमती' },
  { value: 'Gandaki', labelEn: 'Gandaki', labelNe: 'गण्डकी' },
  { value: 'Lumbini', labelEn: 'Lumbini', labelNe: 'लुम्बिनी' },
  { value: 'Karnali', labelEn: 'Karnali', labelNe: 'कर्णाली' },
  { value: 'Sudurpashchim', labelEn: 'Sudurpashchim', labelNe: 'सुदूरपश्चिम' },
];

const URGENCY_OPTIONS = [
  { value: 'CRITICAL' as UrgencyLevel, labelEn: 'Critical - Immediate threat to life', labelNe: 'अति गम्भीर - जीवनको तत्काल खतरा' },
  { value: 'HIGH' as UrgencyLevel, labelEn: 'High - Urgent response needed', labelNe: 'उच्च - तत्काल प्रतिक्रिया आवश्यक' },
  { value: 'MODERATE' as UrgencyLevel, labelEn: 'Moderate - Timely response needed', labelNe: 'मध्यम - समयमै प्रतिक्रिया आवश्यक' },
  { value: 'LOW' as UrgencyLevel, labelEn: 'Low - Monitoring required', labelNe: 'कम - अनुगमन आवश्यक' },
];

export function IncidentForm({ onSubmit, onCancel, language, isLoading }: IncidentFormProps) {
  const [formData, setFormData] = useState<IncidentFormData>({
    title: '',
    description: '',
    hazardCategory: 'OTHER',
    severity: 3,
    urgency: 'MODERATE',
    latitude: 0,
    longitude: 0,
    locationName: '',
    province: 'Bagmati',
    district: '',
    localLevel: '',
    wardNumber: undefined,
    reporterName: '',
    reporterPhone: '',
    reporterEmail: '',
    occurredAt: new Date().toISOString().slice(0, 16),
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Set<keyof IncidentFormData>>(new Set());

  const t = {
    title: language === 'ne' ? 'घटना रिपोर्ट गर्नुहोस्' : 'Report Incident',
    subtitle: language === 'ne' ? 'आपतकालीन घटनाको विवरण भर्नुहोस्' : 'Fill in the details of the emergency incident',
    incidentInfo: language === 'ne' ? 'घटनाको जानकारी' : 'Incident Information',
    locationInfo: language === 'ne' ? 'स्थानको जानकारी' : 'Location Information',
    reporterInfo: language === 'ne' ? 'रिपोर्ट गर्ने व्यक्तिको जानकारी' : 'Reporter Information',
    submit: language === 'ne' ? 'रिपोर्ट पेश गर्नुहोस्' : 'Submit Report',
    cancel: language === 'ne' ? 'रद्द गर्नुहोस्' : 'Cancel',
    submitting: language === 'ne' ? 'पेश गर्दै...' : 'Submitting...',
    required: language === 'ne' ? 'आवश्यक' : 'Required',
    optional: language === 'ne' ? 'वैकल्पिक' : 'Optional',
    requiredMark: '*',
    incidentType: language === 'ne' ? 'घटनाको प्रकार' : 'Incident Type',
    severity: language === 'ne' ? 'गम्भीरता (१-५)' : 'Severity (1-5)',
    urgency: language === 'ne' ? 'तात्कालिकता' : 'Urgency',
    description: language === 'ne' ? 'विवरण' : 'Description',
    latitude: language === 'ne' ? 'अक्षांश' : 'Latitude',
    longitude: language === 'ne' ? 'देशान्तर' : 'Longitude',
    locationName: language === 'ne' ? 'स्थानको नाम' : 'Location Name',
    province: language === 'ne' ? 'प्रदेश' : 'Province',
    district: language === 'ne' ? 'जिल्ला' : 'District',
    localLevel: language === 'ne' ? 'स्थानीय तह' : 'Local Level',
    wardNumber: language === 'ne' ? 'वडा नम्बर' : 'Ward Number',
    occurredAt: language === 'ne' ? 'घटनाको समय' : 'Incident Time',
    reporterName: language === 'ne' ? 'नाम' : 'Name',
    reporterPhone: language === 'ne' ? 'फोन नम्बर' : 'Phone Number',
    reporterEmail: language === 'ne' ? 'ईमेल' : 'Email',
    titlePlaceholder: language === 'ne' ? 'घटनाको संक्षिप्त शीर्षक' : 'Brief incident title',
    descriptionPlaceholder: language === 'ne' ? 'घटनाको विस्तृत विवरण' : 'Detailed description of the incident',
    locationPlaceholder: language === 'ne' ? 'उदाहरण: ठमेल, काठमाडौं' : 'e.g., Thamel, Kathmandu',
    districtPlaceholder: language === 'ne' ? 'उदाहरण: काठमाडौं' : 'e.g., Kathmandu',
    localLevelPlaceholder: language === 'ne' ? 'उदाहरण: काठमाडौं महानगरपालिका' : 'e.g., Kathmandu Metropolitan City',
    wardPlaceholder: language === 'ne' ? 'उदाहरण: १६' : 'e.g., 16',
    phonePlaceholder: '+977-98XXXXXXXX',
    emailPlaceholder: 'email@example.com',
    selectPlaceholder: language === 'ne' ? 'छान्नुहोस्' : 'Select',
    latHelper: language === 'ne' ? 'उदाहरण: २७.७१७२' : 'Example: 27.7172',
    lngHelper: language === 'ne' ? 'उदाहरण: ८५.३२४०' : 'Example: 85.3240',
    severityLow: language === 'ne' ? 'कम' : 'Low',
    severityHigh: language === 'ne' ? 'उच्च' : 'High',
    submitErrorDefault: language === 'ne' ? 'घटना थप गर्न असफल भयो' : 'Failed to submit incident',
    validationTitleMin: language === 'ne' ? 'शीर्षक कम्तिमा ५ अक्षरको हुनुपर्छ' : 'Title must be at least 5 characters',
    validationDescMin: language === 'ne' ? 'विवरण कम्तिमा २० अक्षरको हुनुपर्छ' : 'Description must be at least 20 characters',
    validationLatRange: language === 'ne' ? 'अक्षांश -90 देखि ९० सम्म हुनुपर्छ' : 'Latitude must be between -90 and 90',
    validationLngRange: language === 'ne' ? 'देशान्तर -180 देखि १८० सम्म हुनुपर्छ' : 'Longitude must be between -180 and 180',
    validationLocationRequired: language === 'ne' ? 'स्थानको नाम आवश्यक छ' : 'Location name is required',
    validationProvinceRequired: language === 'ne' ? 'प्रदेश छान्नुहोस्' : 'Please select a province',
    validationDistrictRequired: language === 'ne' ? 'जिल्ला आवश्यक छ' : 'District is required',
    validationSeverityRange: language === 'ne' ? 'गम्भीरता १ देखि ५ सम्म हुनुपर्छ' : 'Severity must be between 1 and 5',
    validationEmailInvalid: language === 'ne' ? 'मान्य ईमेल ठेगाना प्रविष्ट गर्नुहोस्' : 'Please enter a valid email',
    fieldRequired: language === 'ne' ? 'यो फिल्ड आवश्यक छ' : 'This field is required',
  };

  const isRequired = (name: keyof IncidentFormData): boolean => {
    return REQUIRED_FIELDS.includes(name);
  };

  const validateField = useCallback((name: keyof IncidentFormData, value: string | number | undefined): string | null => {
    if (value === undefined || value === '') {
      if (isRequired(name)) {
        return t.fieldRequired;
      }
      return null;
    }

    switch (name) {
      case 'title':
        if ((value as string).trim().length < 5) {
          return t.validationTitleMin;
        }
        break;
      case 'description':
        if ((value as string).trim().length < 20) {
          return t.validationDescMin;
        }
        break;
      case 'latitude':
        if (typeof value === 'number' && (value < -90 || value > 90)) {
          return t.validationLatRange;
        }
        break;
      case 'longitude':
        if (typeof value === 'number' && (value < -180 || value > 180)) {
          return t.validationLngRange;
        }
        break;
      case 'locationName':
        if ((value as string).trim().length < 2) {
          return t.validationLocationRequired;
        }
        break;
      case 'province':
        if (!value) {
          return t.validationProvinceRequired;
        }
        break;
      case 'district':
        if ((value as string).trim().length < 2) {
          return t.validationDistrictRequired;
        }
        break;
      case 'severity':
        if (typeof value === 'number' && (value < 1 || value > 5)) {
          return t.validationSeverityRange;
        }
        break;
      case 'reporterEmail':
        if (value && !(value as string).includes('@')) {
          return t.validationEmailInvalid;
        }
        break;
    }
    return null;
  }, [language]);

  const handleChange = useCallback((name: keyof IncidentFormData, value: string | number | undefined) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    const error = validateField(name, value);
    setErrors(prev => {
      if (error) {
        return { ...prev, [name]: error };
      }
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  }, [validateField]);

  const handleBlur = useCallback((name: keyof IncidentFormData) => {
    setTouchedFields(prev => new Set(prev).add(name));
    // Validate on blur for immediate feedback
    const value = formData[name];
    const error = validateField(name, value);
    setErrors(prev => {
      if (error) {
        return { ...prev, [name]: error };
      }
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  }, [formData, validateField]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Mark all fields as touched
    setTouchedFields(new Set(REQUIRED_FIELDS));

    // Validate all fields
    const newErrors: Record<string, string> = {};
    (Object.keys(formData) as Array<keyof IncidentFormData>).forEach(key => {
      const value = formData[key];
      if (value !== undefined || isRequired(key)) {
        const error = validateField(key, value);
        if (error) newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      setSubmitError(t.submitErrorDefault);
    }
  };

  const getFieldError = (name: keyof IncidentFormData): string | undefined => {
    const touched = touchedFields.has(name);
    const error = errors[name];
    // Show error if field was touched or form was submitted
    if (error && (touched || Object.keys(errors).length > 0)) {
      return error;
    }
    return undefined;
  };

  const renderLabel = (labelKey: string, name: keyof IncidentFormData) => {
    const required = isRequired(name);
    return (
      <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1.5">
        {labelKey}
        {required && (
          <span className="text-danger-500 ml-1" aria-hidden="true">*</span>
        )}
        {required && (
          <span className="sr-only">{t.required}</span>
        )}
      </label>
    );
  };

  return (
    <Card variant="elevated" padding="lg" className="max-w-3xl mx-auto w-full">
      <CardHeader className="mb-6">
        <CardTitle className="text-2xl">{t.title}</CardTitle>
        <CardDescription className="text-base">{t.subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {submitError && (
            <div
              className="p-4 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-lg text-danger-700 dark:text-danger-300 flex items-start gap-3"
              role="alert"
            >
              <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p>{submitError}</p>
            </div>
          )}

          {/* Incident Information */}
          <fieldset className="space-y-6">
            <legend className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              {t.incidentInfo}
            </legend>
            <div className="space-y-5">
              <div>
                {renderLabel(`${t.description} ${t.title}`, 'title')}
                <Textarea
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  onBlur={() => handleBlur('title')}
                  error={getFieldError('title')}
                  placeholder={t.titlePlaceholder}
                  rows={2}
                  aria-describedby={errors.title ? 'title-error' : undefined}
                />
              </div>

              <div>
                {renderLabel(`${t.description} *`, 'description')}
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  onBlur={() => handleBlur('description')}
                  error={getFieldError('description')}
                  placeholder={t.descriptionPlaceholder}
                  rows={4}
                  aria-describedby={errors.description ? 'description-error' : undefined}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  {renderLabel(`${t.incidentType} *`, 'hazardCategory')}
                  <Select
                    options={HAZARD_CATEGORIES.map(c => ({ value: c.value, label: language === 'ne' ? c.labelNe : c.labelEn }))}
                    value={formData.hazardCategory}
                    onChange={(e) => handleChange('hazardCategory', e.target.value as HazardCategory)}
                    onBlur={() => handleBlur('hazardCategory')}
                    error={getFieldError('hazardCategory')}
                    placeholder={t.selectPlaceholder}
                    aria-describedby={errors.hazardCategory ? 'hazardCategory-error' : undefined}
                  />
                </div>

                <div>
                  {renderLabel(`${t.severity} *`, 'severity')}
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={formData.severity}
                      onChange={(e) => handleChange('severity', parseInt(e.target.value, 10))}
                      onBlur={() => handleBlur('severity')}
                      className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-600"
                      aria-valuemin={1}
                      aria-valuemax={5}
                      aria-valuenow={formData.severity}
                      aria-label={t.severity}
                    />
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500 dark:text-gray-400">{t.severityLow}</span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{formData.severity}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{t.severityHigh}</span>
                    </div>
                    {getFieldError('severity') && (
                      <p className="text-sm text-danger-600 dark:text-danger-400" id="severity-error" role="alert">
                        {getFieldError('severity')}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                {renderLabel(`${t.urgency} *`, 'urgency')}
                <Select
                  options={URGENCY_OPTIONS.map(o => ({ value: o.value, label: language === 'ne' ? o.labelNe : o.labelEn }))}
                  value={formData.urgency}
                  onChange={(e) => handleChange('urgency', e.target.value as UrgencyLevel)}
                  onBlur={() => handleBlur('urgency')}
                  error={getFieldError('urgency')}
                  placeholder={t.selectPlaceholder}
                  aria-describedby={errors.urgency ? 'urgency-error' : undefined}
                />
              </div>
            </div>
          </fieldset>

          {/* Location Information */}
          <fieldset className="space-y-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <legend className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </span>
              {t.locationInfo}
            </legend>
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  {renderLabel(`${t.latitude} *`, 'latitude')}
                  <Input
                    type="number"
                    step="0.000001"
                    value={formData.latitude}
                    onChange={(e) => handleChange('latitude', e.target.value ? parseFloat(e.target.value) : 0)}
                    onBlur={() => handleBlur('latitude')}
                    error={getFieldError('latitude')}
                    placeholder="27.7172"
                    helperText={t.latHelper}
                    aria-describedby={errors.latitude ? 'latitude-error' : 'latitude-helper'}
                  />
                </div>

                <div>
                  {renderLabel(`${t.longitude} *`, 'longitude')}
                  <Input
                    type="number"
                    step="0.000001"
                    value={formData.longitude}
                    onChange={(e) => handleChange('longitude', e.target.value ? parseFloat(e.target.value) : 0)}
                    onBlur={() => handleBlur('longitude')}
                    error={getFieldError('longitude')}
                    placeholder="85.3240"
                    helperText={t.lngHelper}
                    aria-describedby={errors.longitude ? 'longitude-error' : 'longitude-helper'}
                  />
                </div>
              </div>

              <div>
                {renderLabel(`${t.locationName} *`, 'locationName')}
                <Input
                  value={formData.locationName}
                  onChange={(e) => handleChange('locationName', e.target.value)}
                  onBlur={() => handleBlur('locationName')}
                  error={getFieldError('locationName')}
                  placeholder={t.locationPlaceholder}
                  aria-describedby={errors.locationName ? 'locationName-error' : undefined}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  {renderLabel(`${t.province} *`, 'province')}
                  <Select
                    options={PROVINCES.map(p => ({ value: p.value, label: language === 'ne' ? p.labelNe : p.labelEn }))}
                    value={formData.province}
                    onChange={(e) => handleChange('province', e.target.value)}
                    onBlur={() => handleBlur('province')}
                    error={getFieldError('province')}
                    placeholder={t.selectPlaceholder}
                    aria-describedby={errors.province ? 'province-error' : undefined}
                  />
                </div>

                <div>
                  {renderLabel(`${t.district} *`, 'district')}
                  <Input
                    value={formData.district}
                    onChange={(e) => handleChange('district', e.target.value)}
                    onBlur={() => handleBlur('district')}
                    error={getFieldError('district')}
                    placeholder={t.districtPlaceholder}
                    aria-describedby={errors.district ? 'district-error' : undefined}
                  />
                </div>

                <div>
                  {renderLabel(t.localLevel, 'localLevel')}
                  <Input
                    value={formData.localLevel || ''}
                    onChange={(e) => handleChange('localLevel', e.target.value)}
                    onBlur={() => handleBlur('localLevel')}
                    placeholder={t.localLevelPlaceholder}
                    aria-describedby="localLevel-helper"
                  />
                  <p id="localLevel-helper" className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{t.optional}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  {renderLabel(t.wardNumber, 'wardNumber')}
                  <Input
                    type="number"
                    min="1"
                    max="99"
                    value={formData.wardNumber || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      handleChange('wardNumber', value ? parseInt(value, 10) : undefined);
                    }}
                    onBlur={() => handleBlur('wardNumber')}
                    placeholder={t.wardPlaceholder}
                    aria-describedby="wardNumber-helper"
                  />
                  <p id="wardNumber-helper" className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{t.optional}</p>
                </div>

                <div>
                  {renderLabel(`${t.occurredAt} *`, 'occurredAt')}
                  <Input
                    type="datetime-local"
                    value={formData.occurredAt}
                    onChange={(e) => handleChange('occurredAt', e.target.value)}
                    onBlur={() => handleBlur('occurredAt')}
                    error={getFieldError('occurredAt')}
                    aria-describedby={errors.occurredAt ? 'occurredAt-error' : undefined}
                  />
                </div>
              </div>
            </div>
          </fieldset>

          {/* Reporter Information */}
          <fieldset className="space-y-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <legend className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </span>
              {t.reporterInfo} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">({t.optional})</span>
            </legend>
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  {renderLabel(t.reporterName, 'reporterName')}
                  <Input
                    value={formData.reporterName || ''}
                    onChange={(e) => handleChange('reporterName', e.target.value)}
                    onBlur={() => handleBlur('reporterName')}
                    placeholder={language === 'ne' ? 'आफ्नो नाम' : 'Your name'}
                    aria-describedby="reporterName-helper"
                  />
                  <p id="reporterName-helper" className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{t.optional}</p>
                </div>

                <div>
                  {renderLabel(t.reporterPhone, 'reporterPhone')}
                  <Input
                    type="tel"
                    value={formData.reporterPhone || ''}
                    onChange={(e) => handleChange('reporterPhone', e.target.value)}
                    onBlur={() => handleBlur('reporterPhone')}
                    placeholder={t.phonePlaceholder}
                    aria-describedby="reporterPhone-helper"
                  />
                  <p id="reporterPhone-helper" className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{t.optional}</p>
                </div>
              </div>

              <div>
                {renderLabel(t.reporterEmail, 'reporterEmail')}
                <Input
                  type="email"
                  value={formData.reporterEmail || ''}
                  onChange={(e) => handleChange('reporterEmail', e.target.value)}
                  onBlur={() => handleBlur('reporterEmail')}
                  error={getFieldError('reporterEmail')}
                  placeholder={t.emailPlaceholder}
                  aria-describedby={errors.reporterEmail ? 'reporterEmail-error' : 'reporterEmail-helper'}
                />
                <p id="reporterEmail-helper" className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{t.optional}</p>
              </div>
            </div>
          </fieldset>

          {/* Submit Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
            {onCancel && (
              <Button type="button" variant="ghost" onClick={onCancel} className="sm:w-auto">
                {t.cancel}
              </Button>
            )}
            <Button type="submit" variant="primary" loading={isLoading} disabled={isLoading} className="sm:w-auto min-w-[160px]">
              {isLoading ? t.submitting : t.submit}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}