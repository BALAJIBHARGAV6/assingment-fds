'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import {
  UploadSection,
  ErrorDisplay,
  MetricsPanel,
  OverallCharts,
  PersonalCharts,
} from '@/components/dashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { parseCSV } from '@/lib/csvParser';
import {
  calculateOverallMetrics,
  calculatePersonMetrics,
  getUniqueRunners,
} from '@/lib/calculations';
import type { RunRecord, ParseError } from '@/types';

export default function Home() {
  const [data, setData] = useState<RunRecord[]>([]);
  const [errors, setErrors] = useState<ParseError[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [selectedPerson, setSelectedPerson] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('overall');

  const handleFileSelect = useCallback(async (file: File) => {
    setIsLoading(true);
    setErrors([]);

    try {
      const result = await parseCSV(file);

      if (result.errors.length > 0 && result.data.length === 0) {
        setErrors(result.errors);
        setData([]);
        setFileName('');
      } else {
        setData(result.data);
        setErrors(result.errors);
        setFileName(file.name);

        if (result.data.length > 0) {
          const runners = getUniqueRunners(result.data);
          if (runners.length > 0) {
            setSelectedPerson(runners[0]);
          }
        }
      }
    } catch (error) {
      setErrors([
        {
          row: 0,
          field: 'file',
          message: `Failed to process file: ${error instanceof Error ? error.message : 'Unknown error'}`,
        },
      ]);
      setData([]);
      setFileName('');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleClear = useCallback(() => {
    setData([]);
    setErrors([]);
    setFileName('');
    setSelectedPerson('');
    setActiveTab('overall');
  }, []);

  const handleDismissErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const runners = useMemo(() => getUniqueRunners(data), [data]);

  const overallMetrics = useMemo(
    () => calculateOverallMetrics(data),
    [data]
  );

  const personalMetrics = useMemo(
    () =>
      selectedPerson
        ? calculatePersonMetrics(data, selectedPerson, data)
        : null,
    [data, selectedPerson]
  );

  const groupAverage = useMemo(
    () => overallMetrics.averageMilesPerRun,
    [overallMetrics]
  );

  const hasData = data.length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <Header />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <section aria-label="File Upload" className="mb-8">
            <UploadSection
              onFileSelect={handleFileSelect}
              isLoading={isLoading}
              hasData={hasData}
              fileName={fileName}
              onClear={handleClear}
            />
          </section>

          {errors.length > 0 && (
            <section aria-label="Errors" className="mb-8">
              <ErrorDisplay errors={errors} onDismiss={hasData ? handleDismissErrors : undefined} />
            </section>
          )}

          {hasData && (
            <>
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="overall">Overall Stats</TabsTrigger>
                    <TabsTrigger value="personal">Personal Stats</TabsTrigger>
                  </TabsList>

                  {activeTab === 'personal' && runners.length > 0 && (
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="person-select"
                        className="text-sm font-medium text-gray-700"
                      >
                        Select Runner:
                      </label>
                      <Select
                        value={selectedPerson}
                        onValueChange={setSelectedPerson}
                      >
                        <SelectTrigger id="person-select" className="w-48">
                          <SelectValue placeholder="Select a runner" />
                        </SelectTrigger>
                        <SelectContent>
                          {runners.map((runner) => (
                            <SelectItem key={runner} value={runner}>
                              {runner}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <TabsContent value="overall" className="space-y-6">
                  <section aria-label="Overall Metrics">
                    <MetricsPanel overallMetrics={overallMetrics} />
                  </section>

                  <section aria-label="Overall Charts">
                    <OverallCharts data={data} />
                  </section>
                </TabsContent>

                <TabsContent value="personal" className="space-y-6">
                  {selectedPerson && personalMetrics ? (
                    <>
                      <section aria-label="Personal Metrics">
                        <MetricsPanel
                          overallMetrics={overallMetrics}
                          personalMetrics={personalMetrics}
                          showPersonal
                        />
                      </section>

                      <section aria-label="Personal Charts">
                        <PersonalCharts
                          data={data}
                          person={selectedPerson}
                          metrics={personalMetrics}
                          groupAverage={groupAverage}
                        />
                      </section>
                    </>
                  ) : (
                    <Card>
                      <CardContent className="flex h-64 items-center justify-center">
                        <p className="text-gray-500">
                          Select a runner to view personal statistics
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}

          {!hasData && !isLoading && errors.length === 0 && (
            <Card className="relative mt-8 overflow-hidden border-0 bg-white shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-indigo-50/50" />
              <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-100/40 to-purple-100/40 blur-3xl" />
              <div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-100/40 to-teal-100/40 blur-3xl" />
              <CardContent className="relative flex flex-col items-center justify-center py-20">
                <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200">
                  <svg
                    className="h-12 w-12 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h2 className="mb-3 text-2xl font-bold text-slate-800">
                  Ready to Analyze Your Runs
                </h2>
                <p className="max-w-md text-center text-slate-500">
                  Upload a CSV file to unlock powerful insights. Your file should contain
                  columns for <span className="font-semibold text-indigo-600">date</span>, <span className="font-semibold text-indigo-600">person</span>,
                  and <span className="font-semibold text-indigo-600">miles run</span>.
                </p>
                <div className="mt-8 flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2 text-slate-400">
                    <div className="h-2 w-2 rounded-full bg-emerald-400" />
                    <span>Instant Charts</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <div className="h-2 w-2 rounded-full bg-amber-400" />
                    <span>Detailed Metrics</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <div className="h-2 w-2 rounded-full bg-indigo-400" />
                    <span>Personal Stats</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
