import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

type KpiResponse = {
  availability: number;
  mtbf: number;
  mttr: number;
  total_downtime: number;
  incident_count: number;
  open_issues: number;
  readiness: { run_units: number; total_units: number };
  units_breakdown: { run: number; pm: number; breakdown: number };
};

export const useKpi = (filters: Record<string, string>) => {
  const queryKey = ['kpi', filters];
  const queryFn = async () => {
    const res = await api.get<KpiResponse>('/kpi', { params: filters });
    return res.data;
  };
  // generic version for TanStack Query v4
  return useQuery<KpiResponse>(queryKey, queryFn, { keepPreviousData: true });
};
