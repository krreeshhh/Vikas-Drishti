'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import TopBar from '../../components/TopBar';
import KpiCard from '../../components/KpiCard';
import HotspotMap from '../../components/HotspotMap';
import QuotaPanel from '../../components/QuotaPanel';
import FundPanel from '../../components/FundPanel';
import RankedList from '../../components/RankedList';
import { useLanguage } from '../../components/LanguageContext';
import { 
  KpiCardSkeleton, 
  TableSkeleton, 
  MapSkeleton 
} from '../../components/SkeletonLoaders';
import { 
  fetchDashboardStats, 
  fetchRequests, 
  DashboardStats, 
  PipelineResult 
} from '../../lib/api';
import { FileText, CheckCircle2, Award, PiggyBank } from 'lucide-react';

export default function Dashboard() {
  const [district, setDistrict] = useState('Coimbatore'); // Default constituency Coimbatore
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [requests, setRequests] = useState<PipelineResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      setError(null);
      try {
        const statsData = await fetchDashboardStats(district);
        const requestsData = await fetchRequests(district);
        
        setStats(statsData);
        setRequests(requestsData);
      } catch (err: any) {
        console.error(err);
        setError('Could not establish connection to the Vikas Drishti backend. Please ensure the Python server is running on port 8000.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [district]);

  // Extract top 3 eligible request IDs for map glow rings
  const eligibleRequests = requests.filter(r => r.rules_verdict.is_eligible);
  const topThreeIds = eligibleRequests.slice(0, 3).map(r => r.id);

  return (
    <div className="flex bg-background min-h-screen">
      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Panel Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Control Header */}
        <TopBar 
          title={t('topbar.title')} 
          selectedDistrict={district}
          onDistrictChange={setDistrict}
        />

        {/* Inner Content scrollable */}
        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          {/* Connection Error Notification */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 dark:bg-red-950/20 dark:border-red-900 rounded-xl text-xs text-status-red flex flex-col gap-1.5 select-none">
              <span className="font-bold">Backend Server Disconnected</span>
              <span>{error}</span>
            </div>
          )}

          {/* KPI Dashboard Row */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCardSkeleton />
              <KpiCardSkeleton />
              <KpiCardSkeleton />
              <KpiCardSkeleton />
            </div>
          ) : stats ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
              <KpiCard
                title={t('kpi.total')}
                value={stats.total_requests}
                icon={FileText}
                subtext={t('kpi.all_channels')}
                trend={{ value: 12.4, isPositive: true }}
              />
              <KpiCard
                title={t('kpi.eligible')}
                value={stats.eligible_count}
                icon={CheckCircle2}
                subtext={t('kpi.passed_audits')}
                trend={{ value: 8.2, isPositive: true }}
              />
              <KpiCard
                title={t('kpi.score')}
                value={stats.avg_priority_score}
                suffix="/100"
                icon={Award}
                subtext={t('kpi.high_value')}
              />
              <KpiCard
                title={t('kpi.fund')}
                value={stats.funds_utilized_lakhs}
                prefix="₹"
                suffix="L"
                icon={PiggyBank}
                subtext={t('kpi.budget_cap')}
                trend={{ value: Math.round((stats.funds_utilized_lakhs / stats.funds_total_lakhs) * 100), isPositive: true }}
              />
            </div>
          ) : null}

          {/* Map + Quota / Fund Section */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Hotspot map covering 2 columns */}
            <div className="xl:col-span-2">
              {loading ? <MapSkeleton /> : <HotspotMap requests={requests} topThreeIds={topThreeIds} />}
            </div>
            
            {/* Side Analytics Quota & Fund track panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6 h-fit">
              {loading ? (
                <div className="h-[400px] bg-card border border-border rounded-2xl skeleton-shimmer" />
              ) : stats ? (
                <>
                  <QuotaPanel 
                    scSpend={stats.sc_st_spend_lakhs * 0.4} // Simulated split for demo visual breakdown
                    stSpend={stats.sc_st_spend_lakhs * 0.6}
                  />
                  <FundPanel 
                    utilized={stats.funds_utilized_lakhs}
                    categoryDistribution={stats.category_distribution}
                  />
                </>
              ) : null}
            </div>
          </div>

          {/* Ranked List table */}
          <div>
            {loading ? <TableSkeleton /> : <RankedList requests={requests} />}
          </div>
        </main>
      </div>
    </div>
  );
}
