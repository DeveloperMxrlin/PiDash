import React from 'react';
import { PieChart, Pie, Cell, Text } from 'recharts';

const COLORS = ['#D3D3D3', '#4f46e5'];

const TwoDataPieChart = ({data}) => {
  const pieData = [
    { name: 'Used', value: parseFloat(data.used) },
    { name: 'Free', value: parseFloat(data.free) },
  ];

  return (
    <PieChart width={data.size} height={data.size}>
      <Pie
        data={pieData}
        cx="50%"
        cy="50%"
        innerRadius={60}
        outerRadius={80}
        paddingAngle={5}
        dataKey="value"
      >
        {pieData.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index]} />
        ))}
      </Pie>
      {/* Text in der Mitte */}
      <Text
        x={data.size/2} // halbe Breite des Charts
        y={data.size/2} // halbe Höhe des Charts
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontSize: '16px', fontWeight: 'bold' }}
      >
        {data.text}
      </Text>
    </PieChart>
  );
};

export default TwoDataPieChart;
