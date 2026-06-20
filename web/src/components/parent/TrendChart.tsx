import { cn } from '@/lib/utils'

interface TrendPoint {
  label: string
  value: number
}

interface TrendChartProps {
  data: TrendPoint[]
  height?: number
  color?: string
  showLabels?: boolean
  className?: string
}

export function TrendChart({
  data,
  height = 120,
  color = '#8B5CF6',
  showLabels = true,
  className,
}: TrendChartProps) {
  if (data.length === 0) return null

  const maxValue = Math.max(...data.map((d) => d.value), 1)
  const padding = { top: 10, bottom: showLabels ? 24 : 10, left: 0, right: 0 }
  const chartH = height - padding.top - padding.bottom

  const points = data
    .map((d, i) => {
      const x = (i / Math.max(data.length - 1, 1)) * 100
      const y = padding.top + chartH * (1 - d.value / maxValue)
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className={cn('w-full', className)}>
      <svg
        viewBox={`0 0 100 ${height}`}
        className="w-full"
        style={{ height }}
        preserveAspectRatio="none"
        aria-label="趋势图"
      >
        {/* 网格线 */}
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1="0"
            y1={padding.top + chartH * (1 - ratio)}
            x2="100"
            y2={padding.top + chartH * (1 - ratio)}
            stroke="#E7E5E4"
            strokeWidth="0.3"
          />
        ))}

        {/* 填充区域 */}
        <polygon
          points={`0,${padding.top + chartH} ${points} 100,${padding.top + chartH}`}
          fill={color}
          opacity="0.1"
        />

        {/* 折线 */}
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 数据点 */}
        {data.map((d, i) => {
          const x = (i / Math.max(data.length - 1, 1)) * 100
          const y = padding.top + chartH * (1 - d.value / maxValue)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="1.5"
              fill="white"
              stroke={color}
              strokeWidth="1.2"
            />
          )
        })}

        {/* X 轴标签 */}
        {showLabels &&
          data.map((d, i) => {
            const x = data.length > 1 ? (i / (data.length - 1)) * 100 : 50
            return (
              <text
                key={i}
                x={x}
                y={height - 4}
                textAnchor="middle"
                className="text-[5px]"
                fill="#A8A29E"
              >
                {d.label}
              </text>
            )
          })}
      </svg>

      {/* 数值标签（仅第一个和最后一个） */}
      {data.length >= 2 && (
        <div className="flex justify-between text-xs text-text-tertiary mt-1">
          <span>{data[0].value}</span>
          <span>{data[data.length - 1].value}</span>
        </div>
      )}
    </div>
  )
}
