export default function PieChartWithNeedle({ data }) {
  const parseMHz = (str) => parseFloat(str.replace(" MHz", ""));

  const minFreq = parseMHz(data.min);
  const maxFreq = parseMHz(data.max);
  const currentFreq = parseMHz(data.current);
  const clampedFreq = Math.min(Math.max(currentFreq, minFreq), maxFreq);
  const angle = ((clampedFreq - minFreq) / (maxFreq - minFreq)) * 180;
  const angleRad = (Math.PI * angle) / 180;

  const radius = 100;
  const width = radius * 2 + 40;
  const height = radius + 60; // mehr Höhe für Text unten und oben

  const cx = width / 2;
  const cy = radius;

  const needleLength = radius - 20;
  const needleX = cx + needleLength * Math.cos(Math.PI - angleRad);
  const needleY = cy - needleLength * Math.sin(angleRad);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      aria-label="CPU Frequency Gauge"
      role="img"
      className="needlechart"
    >
      {/* Halbkreis */}
      <path
        d={`M ${cx - radius},${cy} A ${radius},${radius} 0 0,1 ${cx + radius},${cy}`}
        fill="none"
        stroke="#ddd"
        strokeWidth="20"
        strokeLinecap="round"
      />

      {/* Nadel */}
      <line
        x1={cx}
        y1={cy}
        x2={needleX}
        y2={needleY}
        stroke="#4f46e5"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Mittelpunkt Kreis */}
      <circle cx={cx} cy={cy} r="8" fill="#4f46e5" />

      {/* Aktuelle Frequenz Text zentriert oben */}
      <text
        x={cx}
        y={cy - radius - 20}
        textAnchor="middle"
        fontSize="18"
        fontWeight="bold"
        fill="#4f46e5"
      >
        {currentFreq.toFixed(2)}%
      </text>
    </svg>
  );
}
