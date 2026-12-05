
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
} from "recharts";

type Props = {
  data: {
    x_axis: string;
    y_axis: number;
  }[];
  x_label?: string;
  y_label?: string;
};

export default function LineChart({
  data,
  x_label,
  y_label,
}: Props) {
  return (
    <div className="h-50 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{ top: 15, right: 15, left: 0, bottom: 20 }}
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              {/* <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.2} /> */}
              {/* <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /> */}
              <stop offset="0%" stopColor="#16a34a" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="4 4"
            vertical={false}
            stroke="#e2e8f0"
          />

          <XAxis
            dataKey="x_axis"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#111111" }}
            dy={10}
            label={
              x_label
                ? {
                    value: x_label,
                    position: "insideBottom",
                    offset: -15,
                    fill: "#111111",
                    fontSize: 12,
                  }
                : undefined
            }
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#111111" }}
            dx={-5}
            allowDecimals={false}
            label={
              y_label
                ? {
                    value: y_label,
                    angle: -90,
                    position: "insideLeft",
                    fill: "#111111",
                    fontSize: 12,
                  }
                : undefined
            }
          />

          <Tooltip
            cursor={{
              stroke: "#cbd5e1",
              strokeDasharray: "4 4",
            }}
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              padding: "10px 14px",
            }}
            labelStyle={{
              color: "#64748b",
              fontSize: "12px",
              marginBottom: "4px",
            }}
            itemStyle={{
                color: "#16a34a",
                fontSize: "14px",
                fontWeight: 600,
            }}
            formatter={(value) => [value, y_label || "Total"]}
          />

          <Area
            type="monotone"
            dataKey="y_axis"
            stroke="none"
            fill="url(#chartGradient)"
            connectNulls
          />

          <Line
            type="monotone"
            dataKey="y_axis"
            stroke="#16a34a"
            strokeWidth={3}
            dot={{
                r: 4,
                fill: "#ffffff",
                stroke: "#16a34a",
                strokeWidth: 2,
            }}
            activeDot={{
                r: 7,
                fill: "#16a34a",
                stroke: "#ffffff",
                strokeWidth: 3,
            }}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
