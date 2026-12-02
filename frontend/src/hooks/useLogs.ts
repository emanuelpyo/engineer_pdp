import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

type Log = {
  id: string;
  machine: { code: string; name: string };
  date: string;
  category: string;
  issue: string;
  action: string;
  downtime: number;
  technician: string;
  status: string;
};

type LogsResponse = {
  data: Log[];
  meta: any;
};

export const useLogs = (filters: Record<string, string>, page = 1) => {
  const queryKey = ['logs', filters, page];
  const queryFn = async () => {
    const res = await api.get<LogsResponse>('/logs', {
      params: { ...filters, page },
    });
    return res.data;
  };
  return useQuery<LogsResponse>(queryKey, queryFn, { keepPreviousData: true });
};
