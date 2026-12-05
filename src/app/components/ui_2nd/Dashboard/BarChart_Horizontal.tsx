
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Props = {
  data: {
    id: number;
    title: string;
    total_learner: number;
  }[];
  x_label?: string;
  y_label?: string;
};

export default function BarChart_Horizontal({
  data,
  x_label,
  y_label,
}: Props) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 20, left: 10, bottom: 20 }}
        >
          <CartesianGrid
            strokeDasharray="4 4"
            horizontal={false}
            stroke="#e2e8f0"
          />

          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#111111" }}
            allowDecimals={false}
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
            type="category"
            dataKey="title"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#111111" }}
            width={160}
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
            cursor={{ fill: "#f1f5f9" }}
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
            formatter={(value) => [value, x_label || "Total"]}
          />

          <Bar
            dataKey="total_learner"
            fill="#16a34a"
            radius={[0, 6, 6, 0]}
            barSize={30}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
