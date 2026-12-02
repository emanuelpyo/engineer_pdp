import React from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, RadialLinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut, PolarArea, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, RadialLinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement);

type Props = {
  type: 'bar' | 'line' | 'doughnut' | 'polarArea';
  data: any;
  options?: any;
  height?: string | number;
};

const ChartContainer: React.FC<Props> = ({ type, data, options, height = '300px' }) => {
  const chartProps = { data, options };
  return (
    <div className="bg-white rounded-xl shadow p-4 border border-gray-200" style={{ height }}>
      {type === 'bar' && <Bar {...chartProps} />}
      {type === 'line' && <Line {...chartProps} />}
      {type === 'doughnut' && <Doughnut {...chartProps} />}
      {type === 'polarArea' && <PolarArea {...chartProps} />}
    </div>
  );
};

export default ChartContainer;
