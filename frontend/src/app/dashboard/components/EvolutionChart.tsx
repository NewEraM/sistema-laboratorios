
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DocumentItem = {
  createdAt: string;
};

type Area =
  | "documents"
  | "clients"
  | "nonconformities"
  | "budgets"
  | "finance";

const areas: {
  id: Area;
  label: string;
  available: boolean;
}[] = [
  { id: "documents", label: "Documentos", available: true },
  { id: "clients", label: "Clientes", available: false },
  { id: "nonconformities", label: "Não Conformidades", available: false },
  { id: "budgets", label: "Orçamentos", available: false },
  { id: "finance", label: "Financeiro", available: false },
];

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getDocumentDate(value: string): Date | null {
  if (!value) return null;

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (match) {
    const date = new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    );

    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export default function EvolutionChart({
  documents,
}: {
  documents: DocumentItem[];
}) {
  const [selectedArea, setSelectedArea] = useState<Area>("documents");
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  const chartData = useMemo(() => {
    if (!today) return [];

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (5 - index),
        1
      );

      return {
        key: getMonthKey(date),
        month: date.toLocaleDateString("pt-BR", {
          month: "short",
          year: "2-digit",
        }),
        total: 0,
      };
    });

    const monthMap = new Map(
      months.map((month) => [month.key, month])
    );

    documents.forEach((document) => {
      const date = getDocumentDate(document.createdAt);

      if (!date) return;

      const month = monthMap.get(getMonthKey(date));

      if (month) {
        month.total += 1;
      }
    });

    return months;
  }, [documents, today]);

  const totalLastSixMonths = chartData.reduce(
    (total, month) => total + month.total,
    0
  );

  const selectedAreaInfo = areas.find(
    (area) => area.id === selectedArea
  );

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-bold text-gray-900">
            Evolução mensal
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Acompanhe os indicadores das áreas do laboratório.
          </p>
        </div>

        <select
          value={selectedArea}
          onChange={(event) =>
            setSelectedArea(event.target.value as Area)
          }
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
        >
          {areas.map((area) => (
            <option
              key={area.id}
              value={area.id}
              disabled={!area.available}
            >
              {area.label}
              {!area.available ? " (em integração)" : ""}
            </option>
          ))}
        </select>
      </div>

      {selectedAreaInfo?.available ? (
        <>
          <div className="mt-5">
            <p className="text-sm text-gray-500">
              Documentos cadastrados nos últimos seis meses
            </p>

            <p className="mt-1 text-2xl font-bold text-gray-900">
              {totalLastSixMonths}
            </p>
          </div>

          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 15,
                  left: -15,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  stroke="#e5e7eb"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="month"
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    fontSize: "13px",
                  }}
                  formatter={(value) => [
                    `${value ?? 0} documento(s)`,
                    "Cadastrados",
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey="total"
                  name="Documentos"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#2563eb",
                    strokeWidth: 2,
                    stroke: "#ffffff",
                  }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <div className="flex min-h-72 flex-col items-center justify-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
            <span className="text-2xl text-gray-400">⌛</span>
          </div>

          <h4 className="mt-4 text-sm font-semibold text-gray-800">
            Área ainda não integrada
          </h4>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            Este indicador será disponibilizado quando os registros
            desta área estiverem integrados ao LabControl.
          </p>
        </div>
      )}
    </section>
  );
}
