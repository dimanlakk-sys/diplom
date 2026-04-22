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

const chartColors = ["#0f172a", "#475569", "#0ea5e9", "#f59e0b", "#ef4444"];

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
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Распределение по категориям
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Круговая диаграмма показывает структуру расходов по типам.
          </p>
        </div>

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={breakdown}
                dataKey="amount"
                nameKey="label"
                cx="50%"
                cy="50%"
                outerRadius={110}
                innerRadius={60}
                paddingAngle={3}
              >
                {breakdown.map((item, index) => (
                  <Cell
                    key={`${item.label}-${index}`}
                    fill={chartColors[index % chartColors.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatTooltipValue(value)}
                contentStyle={{
                  borderRadius: "16px",
                  border: "1px solid #e2e8f0",
                  backgroundColor: "#ffffff",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Расходы по месяцам
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            Столбчатый график показывает динамику расходов за выбранный период.
          </p>
        </div>

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly}>
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={90} />
              <Tooltip
                formatter={(value) => formatTooltipValue(value)}
                contentStyle={{
                  borderRadius: "16px",
                  border: "1px solid #e2e8f0",
                  backgroundColor: "#ffffff",
                }}
              />
              <Bar dataKey="amount" fill="#0f172a" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
