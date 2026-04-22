"use client";

import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type BreakdownItem = {
  label: string;
  amount: number;
  count: number;
};

type MonthlyItem = {
  label: string;
  amount: number;
  count: number;
};

type ReportsChartsProps = {
  breakdown: BreakdownItem[];
  monthly: MonthlyItem[];
};

const chartColors = ["#0f172a", "#334155", "#0284c7", "#f59e0b", "#ef4444"];

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

function formatTooltipValue(value: string | number | readonly (string | number)[] | undefined) {
  const firstValue = Array.isArray(value) ? value[0] : value;
  const normalized =
    typeof firstValue === "number" ? firstValue : Number(firstValue ?? 0);
  return moneyFormatter.format(normalized);
}

export function ReportsCharts({ breakdown, monthly }: ReportsChartsProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
        <div className="mb-5 space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Распределение по категориям
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Круговая диаграмма показывает структуру расходов по типам.
          </p>
        </div>

        <div className="h-[320px]">
          <ResponsiveContainer height="100%" width="100%">
            <PieChart>
              <Pie
                cx="50%"
                cy="50%"
                data={breakdown}
                dataKey="amount"
                innerRadius={60}
                nameKey="label"
                outerRadius={110}
                paddingAngle={3}
              >
                {breakdown.map((item, index) => (
                  <Cell
                    fill={chartColors[index % chartColors.length]}
                    key={`${item.label}-${index}`}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "16px",
                  border: "1px solid #e2e8f0",
                  backgroundColor: "#ffffff",
                }}
                formatter={(value) => formatTooltipValue(value)}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/70 bg-white/92 p-6 shadow-[0_18px_60px_-40px_rgba(15,23,42,0.35)]">
        <div className="mb-5 space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Расходы по месяцам
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Столбчатый график помогает увидеть динамику расходов за выбранный период.
          </p>
        </div>

        <div className="h-[320px]">
          <ResponsiveContainer height="100%" width="100%">
            <BarChart data={monthly}>
              <XAxis axisLine={false} dataKey="label" tickLine={false} />
              <YAxis axisLine={false} tickLine={false} width={90} />
              <Tooltip
                contentStyle={{
                  borderRadius: "16px",
                  border: "1px solid #e2e8f0",
                  backgroundColor: "#ffffff",
                }}
                formatter={(value) => formatTooltipValue(value)}
              />
              <Bar dataKey="amount" fill="#0f172a" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
