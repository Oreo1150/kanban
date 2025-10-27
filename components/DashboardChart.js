'use client';

import { useEffect, useState } from 'react';

export default function DashboardChart({ type, data }) {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    setChartData(data);
  }, [data]);

  if (type === 'bar') {
    const maxValue = Math.max(...chartData.map(d => d.value));

    return (
      <div className="space-y-3">
        {chartData.map((item, index) => (
          <div key={index}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-700">{item.label}</span>
              <span className="font-semibold text-gray-900">{item.value}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${(item.value / maxValue) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'progress') {
    return (
      <div className="space-y-4">
        {chartData.map((item, index) => (
          <div key={index} className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between mb-2">
              <span className="font-medium text-gray-800">{item.label}</span>
              <span className="text-gray-600">
                {item.current} / {item.total}
              </span>
            </div>
            <div className="w-full bg-gray-300 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(item.current / item.total) * 100}%` }}
              ></div>
            </div>
            <div className="text-right text-sm text-gray-500 mt-1">
              {Math.round((item.current / item.total) * 100)}%
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
}