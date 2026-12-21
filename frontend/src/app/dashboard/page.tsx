
"use client";

import Link from "next/link";
import { useLabControl } from "../context/LabControlContext";
import EvolutionChart from "./components/EvolutionChart";

export default function Home() {
  const { documents, auditEvents } = useLabControl();

  const activeDocuments = documents.filter(
    (doc) => doc.status !== "Arquivado"
  );

  const publishedCount = activeDocuments.filter(
    (doc) => doc.status === "Publicado"
  ).length;

  const reviewCount = activeDocuments.filter(
    (doc) => doc.status === "Em revisão"
  ).length;

  const pendingCount = activeDocuments.filter(
    (doc) =>
      doc.status === "Em revisão" ||
      doc.status === "Aguardando aprovação" ||
      doc.status === "Ajustes solicitados"
  ).length;

  const indicators = [
    {
      label: "Total de documentos",
      value: documents.length,
      detail: "Documentos cadastrados",
      icon: "▤",
    },
    {
      label: "Publicados",
      value: publishedCount,
      detail: "Documentos vigentes",
      icon: "✓",
    },
    {
      label: "Em revisão",
      value: reviewCount,
      detail: "Aguardando análise",
      icon: "↻",
    },
    {
      label: "Pendências",
      value: pendingCount,
      detail: "Ações em aberto",
      icon: "◷",
    },
  ];

  const recentDocuments = documents.slice(0, 5);
  const recentActivities = auditEvents.slice(0, 5);

  return (
    <main className="mx-auto max-w-7xl space-y-7 p-5 md:p-9">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">
            Visão geral
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Acompanhe os indicadores e as atividades do laboratório.
          </p>
        </div>

        <Link
          href="/documents/new"
          className="rounded-lg bg-blue-700 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
        >
          + Novo documento
        </Link>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicators.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                {item.label}
              </p>

              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-lg text-blue-700">
                {item.icon}
              </span>
            </div>

            <p className="mt-4 text-3xl font-bold text-gray-900">
              {item.value}
            </p>

            <p className="mt-2 text-xs text-gray-500">
              {item.detail}
            </p>
          </div>
        ))}
      </section>

      <EvolutionChart documents={documents} />

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-gray-900">
                Documentos recentes
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Últimos documentos cadastrados.
              </p>
            </div>

            <Link
              href="/documents"
              className="text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              Ver documentos →
            </Link>
          </div>

          {recentDocuments.length > 0 ? (
            <div className="mt-5 divide-y divide-gray-100">
              {recentDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {doc.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {doc.code} · {doc.category}
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                ▤
              </div>

              <h4 className="mt-4 text-sm font-semibold text-gray-800">
                Nenhum documento cadastrado
              </h4>

              <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                Os documentos adicionados ao LabControl aparecerão aqui.
              </p>

              <Link
                href="/documents/new"
                className="mt-5 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Cadastrar primeiro documento →
              </Link>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-gray-900">
            Atividades recentes
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Histórico de ações realizadas no sistema.
          </p>

          {recentActivities.length > 0 ? (
            <div className="mt-5 divide-y divide-gray-100">
              {recentActivities.map((event) => (
                <div key={event.id} className="py-3">
                  <p className="text-sm font-semibold text-gray-800">
                    {event.action}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {event.document} · {event.user}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {event.date}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                ✓
              </div>

              <h4 className="mt-4 text-sm font-semibold text-gray-800">
                Nenhuma atividade registrada
              </h4>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                As atividades aparecerão aqui conforme o sistema for utilizado.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">
        <h3 className="text-sm font-semibold text-blue-900">
          Controle de documentos
        </h3>

        <p className="mt-1 text-sm leading-6 text-blue-800">
          Centralize os documentos do laboratório, acompanhe as revisões,
          controle as aprovações e mantenha a rastreabilidade das alterações.
        </p>
      </section>
    </main>
  );
}
