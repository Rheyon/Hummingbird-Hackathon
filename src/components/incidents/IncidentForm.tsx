'use client';

import { useState } from 'react';
import { HazardCategory, IncidentStatus, UrgencyLevel, Language, IncidentFormData } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { clsx } from 'clsx';

interface IncidentFormProps {
  onSubmit: (data: IncidentFormData) => Promise<void>;
  onCancel?: () => void;
  language: Language;
  isLoading?: boolean;
}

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

  const validateField = (name: keyof IncidentFormData, value: string | number): string | null => {
    switch (name) {
      case 'title':
        if (!value || (value as string).trim().length < 5) {
          return language === 'ne' ? 'शीर्षक कम्तिमा ५ अक्षरको हुनुपर्छ' : 'Title must be at least 5 characters';
        }
        break;
      case 'description':
        if (!value || (value as string).trim().length < 20) {
          return language === 'ne' ? 'विवरण कम्तिमा २० अक्षरको हुनुपर्छ' : 'Description must be at least 20 characters';
        }
        break;
      case 'latitude':
        if (typeof value === 'number' && (value < -90 || value > 90)) {
          return language === 'ne' ? 'अक्षांश -90 देखि ९० सम्म हुनुपर्छ' : 'Latitude must be between -90 and 90';
        }
        break;
      case 'longitude':
        if (typeof value === 'number' && (value < -180 || value > 180)) {
          return language === 'ne' ? 'देशान्तर -180 देखि १८० सम्म हुनुपर्छ' : 'Longitude must be between -180 and 180';
        }
        break;
      case 'locationName':
        if (!value || (value as string).trim().length < 2) {
          return language === 'ne' ? 'स्थानको नाम आवश्यक छ' : 'Location name is required';
        }
        break;
      case 'province':
        if (!value) {
          return language === 'ne' ? 'प्रदेश छान्नुहोस्' : 'Please select a province';
        }
        break;
      case 'district':
        if (!value || (value as string).trim().length < 2) {
          return language === 'ne' ? 'जिल्ला आवश्यक छ' : 'District is required';
        }
        break;
      case 'severity':
        if (typeof value === 'number' && (value < 1 || value > 5)) {
          return language === 'ne' ? 'गम्भीरता १ देखि ५ सम्म हुनुपर्छ' : 'Severity must be between 1 and 5';
        }
        break;
      case 'reporterEmail':
        if (value && !(value as string).includes('@')) {
          return language === 'ne' ? 'मान्य ईमेल ठेगाना प्रविष्ट गर्नुहोस्' : 'Please enter a valid email';
        }
        break;
    }
    return null;
  };

  const handleChange = (name: keyof IncidentFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    const error = validateField(name, value);
    setErrors(prev => {
      if (error) {
        return { ...prev, [name]: error };
      }
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // Validate all fields
    const newErrors: Record<string, string> = {};
    (Object.keys(formData) as Array<keyof IncidentFormData>).forEach(key => {
      const value = formData[key];
      if (value !== undefined) {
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
      setSubmitError(language === 'ne' ? 'घटना थप गर्न असफल भयो' : 'Failed to submit incident');
    }
  };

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
  };

  return (
    <Card variant="elevated" padding="lg" className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.subtitle}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {submitError && (
            <div className="p-4 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-lg text-danger-700 dark:text-danger-300" role="alert">
              {submitError}
            </div>
          )}

          {/* Incident Information */}
          <fieldset>
            <legend className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">{t.incidentInfo}</legend>
            <div className="space-y-4">
              <Textarea
                label={`${t.title} *`}
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                error={errors.title}
                placeholder={language === 'ne' ? 'घटनाको संक्षिप्त शीर्षक' : 'Brief incident title'}
                rows={2}
              />

              <Textarea
                label={`${language === 'ne' ? 'विवरण' : 'Description'} *`}
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                error={errors.description}
                placeholder={language === 'ne' ? 'घटनाको विस्तृत विवरण' : 'Detailed description of the incident'}
                rows={4}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label={`${language === 'ne' ? 'घटनाको प्रकार' : 'Incident Type'} *`}
                  options={HAZARD_CATEGORIES.map(c => ({ value: c.value, label: language === 'ne' ? c.labelNe : c.labelEn }))}
                  value={formData.hazardCategory}
                  onChange={(e) => handleChange('hazardCategory', e.target.value as HazardCategory)}
                  error={errors.hazardCategory}
                  placeholder={language === 'ne' ? 'छान्नुहोस्' : 'Select'}
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    {language === 'ne' ? 'गम्भीरता (१-५)' : 'Severity (1-5)'} *
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={formData.severity}
                    onChange={(e) => handleChange('severity', parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600 dark:bg-gray-700"
                    aria-valuemin={1}
                    aria-valuemax={5}
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>{language === 'ne' ? 'कम' : 'Low'}</span>
                    <span className="font-medium">{formData.severity}</span>
                    <span>{language === 'ne' ? 'उच्च' : 'High'}</span>
                  </div>
                  {errors.severity && <p className="mt-1.5 text-sm text-danger-600 dark:text-danger-400">{errors.severity}</p>}
                </div>
              </div>

              <Select
                label={`${language === 'ne' ? 'तात्कालिकता' : 'Urgency'} *`}
                options={URGENCY_OPTIONS.map(o => ({ value: o.value, label: language === 'ne' ? o.labelNe : o.labelEn }))}
                value={formData.urgency}
                onChange={(e) => handleChange('urgency', e.target.value as UrgencyLevel)}
                error={errors.urgency}
                placeholder={language === 'ne' ? 'छान्नुहोस्' : 'Select'}
              />
            </div>
          </fieldset>

          {/* Location Information */}
          <fieldset>
            <legend className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">{t.locationInfo}</legend>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={`${language === 'ne' ? 'अक्षांश' : 'Latitude'} *`}
                  type="number"
                  step="0.000001"
                  value={formData.latitude}
                  onChange={(e) => handleChange('latitude', parseFloat(e.target.value))}
                  error={errors.latitude}
                  placeholder="27.7172"
                  helperText={language === 'ne' ? 'उदाहरण: २७.७१७२' : 'Example: 27.7172'}
                />

                <Input
                  label={`${language === 'ne' ? 'देशान्तर' : 'Longitude'} *`}
                  type="number"
                  step="0.000001"
                  value={formData.longitude}
                  onChange={(e) => handleChange('longitude', parseFloat(e.target.value))}
                  error={errors.longitude}
                  placeholder="85.3240"
                  helperText={language === 'ne' ? 'उदाहरण: ८५.३२४०' : 'Example: 85.3240'}
                />
              </div>

              <Input
                label={`${language === 'ne' ? 'स्थानको नाम' : 'Location Name'} *`}
                value={formData.locationName}
                onChange={(e) => handleChange('locationName', e.target.value)}
                error={errors.locationName}
                placeholder={language === 'ne' ? 'उदाहरण: ठमेल, काठमाडौं' : 'e.g., Thamel, Kathmandu'}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Select
                  label={`${language === 'ne' ? 'प्रदेश' : 'Province'} *`}
                  options={PROVINCES.map(p => ({ value: p.value, label: language === 'ne' ? p.labelNe : p.labelEn }))}
                  value={formData.province}
                  onChange={(e) => handleChange('province', e.target.value)}
                  error={errors.province}
                  placeholder={language === 'ne' ? 'छान्नुहोस्' : 'Select'}
                />

                <Input
                  label={`${language === 'ne' ? 'जिल्ला' : 'District'} *`}
                  value={formData.district}
                  onChange={(e) => handleChange('district', e.target.value)}
                  error={errors.district}
                  placeholder={language === 'ne' ? 'उदाहरण: काठमाडौं' : 'e.g., Kathmandu'}
                />

                <Input
                  label={`${language === 'ne' ? 'स्थानीय तह' : 'Local Level'} ${t.optional}`}
                  value={formData.localLevel || ''}
                  onChange={(e) => handleChange('localLevel', e.target.value)}
                  placeholder={language === 'ne' ? 'उदाहरण: काठमाडौं महानगरपालिका' : 'e.g., Kathmandu Metropolitan City'}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={`${language === 'ne' ? 'वडा नम्बर' : 'Ward Number'} ${t.optional}`}
                  type="number"
                  min="1"
                  max="99"
                  value={formData.wardNumber || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    handleChange('wardNumber', value ? parseInt(value, 10) : '');
                  }}
                  placeholder={language === 'ne' ? 'उदाहरण: १६' : 'e.g., 16'}
                />

                <Input
                  label={`${language === 'ne' ? 'घटनाको समय' : 'Incident Time'} *`}
                  type="datetime-local"
                  value={formData.occurredAt}
                  onChange={(e) => handleChange('occurredAt', e.target.value)}
                  error={errors.occurredAt}
                />
              </div>
            </div>
          </fieldset>

          {/* Reporter Information */}
          <fieldset>
            <legend className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">{t.reporterInfo} ({t.optional})</legend>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={`${language === 'ne' ? 'नाम' : 'Name'}`}
                  value={formData.reporterName || ''}
                  onChange={(e) => handleChange('reporterName', e.target.value)}
                  placeholder={language === 'ne' ? 'आफ्नो नाम' : 'Your name'}
                />

                <Input
                  label={`${language === 'ne' ? 'फोन नम्बर' : 'Phone Number'}`}
                  type="tel"
                  value={formData.reporterPhone || ''}
                  onChange={(e) => handleChange('reporterPhone', e.target.value)}
                  placeholder="+977-98XXXXXXXX"
                />
              </div>

              <Input
                label={`${language === 'ne' ? 'ईमेल' : 'Email'}`}
                type="email"
                value={formData.reporterEmail || ''}
                onChange={(e) => handleChange('reporterEmail', e.target.value)}
                error={errors.reporterEmail}
                placeholder={language === 'ne' ? 'email@example.com' : 'email@example.com'}
              />
            </div>
          </fieldset>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            {onCancel && (
              <Button type="button" variant="ghost" onClick={onCancel}>
                {t.cancel}
              </Button>
            )}
            <Button type="submit" variant="primary" loading={isLoading} disabled={isLoading}>
              {isLoading ? t.submitting : t.submit}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}