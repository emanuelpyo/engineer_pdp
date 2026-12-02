import React, { useMemo } from 'react';
import { useMachines } from '../hooks/useMachines';

type Props = {
  filters: Record<string, string>;
  setFilters: (f: Record<string, string>) => void;
};

const periods = [
  { value: 'ALL', label: 'All Periods' },
  { value: 'Q1', label: 'Q1' },
  { value: 'Q2', label: 'Q2' },
  { value: 'Q3', label: 'Q3' },
  { value: 'Q4', label: 'Q4' },
];

const FilterBar: React.FC<Props> = ({ filters, setFilters }) => {
  const { data: machinesData } = useMachines({});

  const { areas, categories } = useMemo(() => {
    const machines = machinesData?.data ?? [];
    return {
      areas: Array.from(new Set(machines.map((m: any) => m.user_area))).filter(Boolean),
      categories: Array.from(new Set(machines.map((m: any) => m.category))).filter(Boolean),
    };
  }, [machinesData]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      <select name="area" value={filters.area || ''} onChange={handleChange} className="border rounded p-2">
        <option value="">All Areas</option>
        {areas.map((a) => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>
      <select name="category" value={filters.category || ''} onChange={handleChange} className="border rounded p-2">
        <option value="">All Categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <select name="period" value={filters.period || 'ALL'} onChange={handleChange} className="border rounded p-2">
        {periods.map((p) => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>
      <input
        type="text"
        name="search"
        placeholder="Search…"
        value={filters.search || ''}
        onChange={handleChange}
        className="border rounded p-2"
      />
    </div>
  );
};

export default FilterBar;
