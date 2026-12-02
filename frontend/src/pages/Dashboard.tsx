import React, { useState, useMemo } from 'react';
import { useKpi } from '../hooks/useKpi';
import { useLogs } from '../hooks/useLogs';
import { useMachines } from '../hooks/useMachines';
import FilterBar from '../components/FilterBar';
import KpiCard from '../components/KpiCard';
import ChartContainer from '../components/ChartContainer';

const Dashboard: React.FC = () => {
  const [filters, setFilters] = useState<Record<string, string>>({});

  // KPI numbers
  const { data: kpi, isLoading: kpiLoading } = useKpi(filters);

  // Fetch all logs for charts (set high per_page to get all)
  const { data: logsData, isLoading: logsLoading } = useLogs({ ...filters, per_page: '1000' });

  // Need machines to compute totalUnits and area mapping
  const { data: machinesData } = useMachines({});

  const chartData = useMemo(() => {
    if (!logsData || !machinesData) return null;
    const logs = logsData.data;
    const machines = machinesData.data;
    const totalUnits = kpi?.readiness?.total_units || machines.reduce((s: number, m: any) => s + m.units, 0);
    const period = filters.period || 'ALL';
    const hoursPerUnit = (() => {
      const p = period.toUpperCase();
      if (['Q1', 'Q2', 'Q3'].includes(p)) return 1440;
      if (p === 'Q4') return 960;
      return 5280;
    })();
    const totalScheduledHours = Math.max(totalUnits * hoursPerUnit, 1);

    // Monthly downtime (Jan‑Dec)
    const monthlyDowntime = Array(12).fill(0);
    logs.forEach((l: any) => {
      const month = new Date(l.date).getMonth(); // 0‑11
      monthlyDowntime[month] += Number(l.downtime);
    });
    const monthlyAvail = monthlyDowntime.map((dt) => {
      const av = ((totalScheduledHours - dt) / totalScheduledHours) * 100;
      return Number(av.toFixed(2));
    });

    // Area downtime
    const areaMap: Record<string, number> = {};
    logs.forEach((l: any) => {
      const area = l.machine?.user_area || 'Unknown';
      areaMap[area] = (areaMap[area] || 0) + Number(l.downtime);
    });
    const areaLabels = Object.keys(areaMap);
    const areaValues = areaLabels.map((a) => Number(areaMap[a].toFixed(1)));

    // Top 8 machines
    const machineDt: Record<string, number> = {};
    logs.forEach((l: any) => {
      const code = l.machine?.code || 'Unknown';
      machineDt[code] = (machineDt[code] || 0) + Number(l.downtime);
    });
    const topMachines = Object.entries(machineDt)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    const topLabels = topMachines.map((e) => e[0]);
    const topValues = topMachines.map((e) => Number(e[1].toFixed(1)));

    // Root cause distribution
    const rcMap: Record<string, number> = {};
    logs.forEach((l: any) => {
      const cat = l.category;
      rcMap[cat] = (rcMap[cat] || 0) + Number(l.downtime);
    });
    const rcLabels = Object.keys(rcMap);
    const rcValues = rcLabels.map((c) => Number(rcMap[c].toFixed(1)));

    return {
      monthlyDowntime,
      monthlyAvail,
      areaLabels,
      areaValues,
      topLabels,
      topValues,
      rcLabels,
      rcValues,
    };
  }, [logsData, machinesData, filters, kpi]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Engineering Dashboard</h1>
      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpi && (
          <>
            <KpiCard title="Availability" value={`${kpi.availability}%`} target="≥ 97.5%" badge={kpi.availability >= 97.5 ? 'On Target' : 'Below Target'} badgeColor={kpi.availability >= 97.5 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'} />
            <KpiCard title="MTBF (Jam)" value={kpi.mtbf} target="≥ 350 Jam" />
            <KpiCard title="MTTR (Jam)" value={kpi.mttr} target="≤ 3.00 Jam" badge={kpi.mttr <= 3 ? 'Respon Cepat' : 'Melebihi Target'} />
            <KpiCard title="Downtime (Jam)" value={kpi.total_downtime} />
            <KpiCard title="Readiness" value={`${kpi.readiness.run_units} / ${kpi.readiness.total_units}`} />
          </>
        )}
        {kpiLoading && <div>Loading KPI…</div>}
      </div>

      {/* Filters */}
      <FilterBar filters={filters} setFilters={setFilters} />

      {/* Charts */}
      {chartData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Monthly downtime + availability */}
          <ChartContainer
            type="bar"
            data={{
              labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
              datasets: [
                {
                  type: 'bar',
                  label: 'Downtime (Jam)',
                  data: chartData.monthlyDowntime,
                  backgroundColor: 'rgba(244,63,94,0.85)',
                },
                {
                  type: 'line',
                  label: 'Availability (%)',
                  data: chartData.monthlyAvail,
                  borderColor: '#10b981',
                  backgroundColor: 'rgba(16,185,129,0.15)',
                  yAxisID: 'y1',
                },
              ],
            }}
            options={{
              responsive: true,
              scales: {
                y: { beginAtZero: true, title: { display: true, text: 'Downtime (Jam)' } },
                y1: { position: 'right', min: 90, max: 100, title: { display: true, text: 'Availability (%)' } },
              },
            }}
          />
          {/* Area downtime */}
          <ChartContainer
            type="doughnut"
            data={{
              labels: chartData.areaLabels,
              datasets: [{ data: chartData.areaValues, backgroundColor: ['#3b82f6','#f43f5e','#f59e0b','#10b981','#8b5cf6','#06b6d4','#ec4899','#64748b','#84cc16'] }],
            }}
          />
          {/* Top machines */}
          <ChartContainer
            type="bar"
            data={{
              labels: chartData.topLabels,
              datasets: [{ label: 'Total Downtime (Jam)', data: chartData.topValues, backgroundColor: 'rgba(59,130,246,0.85)' }],
            }}
            options={{ indexAxis: 'y', scales: { x: { beginAtZero: true } } }}
          />
          {/* Root cause */}
          <ChartContainer
            type="polarArea"
            data={{
              labels: chartData.rcLabels,
              datasets: [{ data: chartData.rcValues, backgroundColor: ['rgba(244,63,94,0.75)','rgba(59,130,246,0.75)','rgba(245,158,11,0.75)','rgba(16,185,129,0.75)','rgba(139,92,246,0.75)','rgba(6,182,212,0.75)'] }],
            }}
          />
        </div>
      )}
      {(logsLoading || !chartData) && <div>Loading charts…</div>}
    </div>
  );
};

export default Dashboard;
