'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { Language, IncidentFormData } from '@/types';
import { IncidentForm } from '@/components/incidents/IncidentForm';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button, LinkButton } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { clsx } from 'clsx';

interface AIAnalysisResult {
  classification?: {
    hazardCategory: string;
    confidence: number;
    reasoning: string;
  };
  extraction?: {
    location: string;
    casualties: string;
    damage: string;
    time: string;
  };
  triage?: {
    priority: string;
    urgency: string;
    recommendedActions: string[];
  };
  summary?: {
    en: string;
    ne: string;
  };
}

export default function ReportPage() {
  const [language, setLanguage] = useState<Language>('en');
  const [isLoading, setIsLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submittedIncident, setSubmittedIncident] = useState<any>(null);
  const [aiResults, setAiResults] = useState<AIAnalysisResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const t = {
    title: language === 'ne' ? 'घटना रिपोर्ट गर्नुहोस्' : 'Report Incident',
    subtitle: language === 'ne' ? 'आपतकालीन घटनाको विवरण भर्नुहोस् र AI विश्लेषण प्राप्त गर्नुहोस्' : 'Fill in incident details and get AI-powered analysis',
    aiAnalysis: language === 'ne' ? 'AI विश्लेषण' : 'AI Analysis',
    classification: language === 'ne' ? 'वर्गीकरण' : 'Classification',
    extraction: language === 'ne' ? 'सूचना निष्कर्षण' : 'Entity Extraction',
    triage: language === 'ne' ? 'त्रिआज/प्राथमिकता' : 'Triage & Priority',
    summary: language === 'ne' ? 'सारांश' : 'Summary',
    confidence: language === 'ne' ? 'आत्मविश्वास' : 'Confidence',
    reasoning: language === 'ne' ? 'कारण' : 'Reasoning',
    recommendedActions: language === 'ne' ? 'सिफारिस गरिएका कार्यहरू' : 'Recommended Actions',
    backToForm: language === 'ne' ? 'फिर्ता फारममा' : 'Back to Form',
    newReport: language === 'ne' ? 'नयाँ रिपोर्ट' : 'New Report',
    viewDashboard: language === 'ne' ? 'ड्यासबोर्ड हेर्नुहोस्' : 'View Dashboard',
    demoNotice: language === 'ne'
      ? 'डेमो मोड: AI विश्लेषण FreeLLMAPI (स्थानीय LLM) प्रयोग गर्दछ। वास्तविक तथ्यांकहरू भिन्न हुन सक्छन्।'
      : 'Demo Mode: AI analysis uses FreeLLMAPI (local LLM). Actual results may differ.',
  };

  const handleSubmit = async (data: IncidentFormData) => {
    setIsLoading(true);
    setAiResults(null);

    try {
      // Submit incident
      const response = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const incident = await response.json();
      setSubmittedIncident(incident);
      setSubmitSuccess(true);

      // Run AI analysis
      setAiLoading(true);
      await runAIAnalysis(incident, data);
    } catch (error) {
      console.error('Failed to submit:', error);
      throw error;
    } finally {
      setIsLoading(false);
      setAiLoading(false);
    }
  };

  const runAIAnalysis = async (incident: any, formData: IncidentFormData) => {
    const results: AIAnalysisResult = {};

    try {
      // Run all AI analyses in parallel
      const [classifyRes, extractRes, triageRes, summarizeRes] = await Promise.allSettled([
        fetch('/api/ai/classify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            hazardCategory: formData.hazardCategory,
          }),
        }),
        fetch('/api/ai/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            description: formData.description,
            hazardCategory: formData.hazardCategory,
          }),
        }),
        fetch('/api/ai/triage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            hazardCategory: formData.hazardCategory,
            severity: formData.severity,
            urgency: formData.urgency,
            description: formData.description,
            locationName: formData.locationName,
          }),
        }),
        fetch('/api/ai/summarize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            incident: {
              ...incident,
              title: formData.title,
              description: formData.description,
              hazardCategory: formData.hazardCategory,
              severity: formData.severity,
              urgency: formData.urgency,
              locationName: formData.locationName,
            },
            language: 'both',
          }),
        }),
      ]);

      if (classifyRes.status === 'fulfilled') {
        results.classification = await classifyRes.value.json();
      }
      if (extractRes.status === 'fulfilled') {
        results.extraction = await extractRes.value.json();
      }
      if (triageRes.status === 'fulfilled') {
        results.triage = await triageRes.value.json();
      }
      if (summarizeRes.status === 'fulfilled') {
        results.summary = await summarizeRes.value.json();
      }

      setAiResults(results);
    } catch (error) {
      console.error('AI analysis failed:', error);
    }
  };

  const handleNewReport = () => {
    setSubmitSuccess(false);
    setSubmittedIncident(null);
    setAiResults(null);
  };

  if (submitSuccess && submittedIncident) {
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
          {/* Success Message */}
          <Card variant="elevated" padding="lg" className="mb-8 border-l-4 border-green-500">
            <CardContent className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">
                  {language === 'ne' ? 'घटना सफलतापूर्वक रिपोर्ट भयो!' : 'Incident Reported Successfully!'}
                </h3>
                <p className="text-green-700 dark:text-green-300 mt-1">
                  {language === 'ne'
                    ? `घटना ID: ${submittedIncident.id} | स्थिति: ${submittedIncident.status}`
                    : `Incident ID: ${submittedIncident.id} | Status: ${submittedIncident.status}`}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* AI Analysis Results */}
          {aiResults && (
            <section className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                {t.aiAnalysis}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Classification */}
                {aiResults.classification && (
                  <Card variant="elevated" padding="lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Badge variant="default">{t.classification}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.confidence}</label>
                        <div className="mt-1 flex items-center gap-3">
                          <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-600 rounded-full transition-all"
                              style={{ width: `${aiResults.classification.confidence * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {Math.round(aiResults.classification.confidence * 100)}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                          {language === 'ne' ? 'घटनाको प्रकार' : 'Hazard Category'}
                        </label>
                        <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
                          {aiResults.classification.hazardCategory}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.reasoning}</label>
                        <p className="mt-1 text-gray-700 dark:text-gray-300">{aiResults.classification.reasoning}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Extraction */}
                {aiResults.extraction && (
                  <Card variant="elevated" padding="lg">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Badge variant="default">{t.extraction}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {aiResults.extraction.location && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {language === 'ne' ? 'स्थान' : 'Location'}
                          </label>
                          <p className="mt-1 text-gray-900 dark:text-white">{aiResults.extraction.location}</p>
                        </div>
                      )}
                      {aiResults.extraction.casualties && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {language === 'ne' ? 'हताहत' : 'Casualties'}
                          </label>
                          <p className="mt-1 text-gray-900 dark:text-white">{aiResults.extraction.casualties}</p>
                        </div>
                      )}
                      {aiResults.extraction.damage && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {language === 'ne' ? 'क्षति' : 'Damage'}
                          </label>
                          <p className="mt-1 text-gray-900 dark:text-white">{aiResults.extraction.damage}</p>
                        </div>
                      )}
                      {aiResults.extraction.time && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {language === 'ne' ? 'समय' : 'Time'}
                          </label>
                          <p className="mt-1 text-gray-900 dark:text-white">{aiResults.extraction.time}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Triage */}
                {aiResults.triage && (
                  <Card variant="elevated" padding="lg" className="md:col-span-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Badge variant="default">{t.triage}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {language === 'ne' ? 'प्राथमिकता' : 'Priority'}
                          </label>
                          <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
                            {aiResults.triage.priority}
                          </p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {language === 'ne' ? 'तात्कालिकता' : 'Urgency'}
                          </label>
                          <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
                            {aiResults.triage.urgency}
                          </p>
                        </div>
                      </div>
                      {aiResults.triage.recommendedActions && aiResults.triage.recommendedActions.length > 0 && (
                        <div>
                          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">{t.recommendedActions}</label>
                          <ul className="mt-2 space-y-2">
                            {aiResults.triage.recommendedActions.map((action, i) => (
                              <li key={i} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                <svg className="w-5 h-5 text-primary-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                {action}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Summary */}
                {aiResults.summary && (
                  <Card variant="elevated" padding="lg" className="md:col-span-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Badge variant="default">{t.summary}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">English</label>
                        <p className="mt-1 text-gray-900 dark:text-white whitespace-pre-wrap">{aiResults.summary.en}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400">नेपाली</label>
                        <p className="mt-1 text-gray-900 dark:text-white whitespace-pre-wrap">{aiResults.summary.ne}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </section>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="primary" onClick={handleNewReport} size="lg">
              {t.newReport}
            </Button>
            <LinkButton variant="secondary" href="/dashboard" size="lg">
              {t.viewDashboard}
            </LinkButton>
          </div>
        </main>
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
        <IncidentForm
          onSubmit={handleSubmit}
          language={language}
          isLoading={isLoading || aiLoading}
        />
      </main>
    </div>
  );
}