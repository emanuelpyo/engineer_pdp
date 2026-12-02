import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';

type Machine = {
  id: number;
  code: string;
  name: string;
  category: string;
  user_area: string;
  units: number;
};

type MachinesResponse = {
  data: Machine[];
  meta: any;
};

export const useMachines = (filters: Record<string, string>, page = 1) => {
  const queryKey = ['machines', filters, page];
  const queryFn = async () => {
    const res = await api.get<MachinesResponse>('/machines', {
      params: { ...filters, page },
    });
    return res.data;
  };
  return useQuery<MachinesResponse>(queryKey, queryFn, { keepPreviousData: true });
};
