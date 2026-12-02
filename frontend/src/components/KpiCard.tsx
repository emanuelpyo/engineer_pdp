import React from 'react';

type Props = {
  title: string;
  value: string | number;
  target?: string;
  badge?: string;
  badgeColor?: string;
};

const KpiCard: React.FC<Props> = ({ title, value, target, badge, badgeColor }) => {
  return (
    <div className="bg-white rounded-xl shadow p-5 border border-gray-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500">{title}</p>
          <h3 className="text-2xl font-extrabold mt-1.5">{value}</h3>
        </div>
        {badge && (
          <div className={`px-2 py-0.5 rounded-full text-xs font-semibold ${badgeColor || 'bg-emerald-100 text-emerald-700'}`}> {badge} </div>
        )}
      </div>
      {target && (
        <p className="text-xs text-gray-500 mt-2">Target KPI: <strong>{target}</strong></p>
      )}
    </div>
  );
};

export default KpiCard;
