
"use client";

import { useMemo, useState } from "react";
import { useLabControl } from "../context/LabControlContext";

export default function AuditPage() {
  const { auditEvents: events } = useLabControl();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const term = search.toLowerCase();

      const matchesSearch =
        event.user.toLowerCase().includes(term) ||
        event.action.toLowerCase().includes(term) ||
        event.document.toLowerCase().includes(term) ||
        event.details.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "Todas" ||
        event.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [events, search, categoryFilter]);

  const documentEvents = events.filter(
    (event) => event.category === "Documento"
  ).length;

  const approvalEvents = events.filter(
    (event) => event.category === "Aprovação"
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-9">
      <section>
        <h1 className="text-2xl font-bold text-gray-900">
          Auditoria
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Consulte o histórico de atividades e alterações realizadas no LabControl.
        </p>
      </section>

      {/* INDICADORES */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total de atividades</p>
          <p className="mt-3 text-3xl font-bold text-gray-900">
            {events.length}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Registros no histórico
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Atividades de documentos
          </p>
          <p className="mt-3 text-3xl font-bold text-blue-700">
            {documentEvents}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Criações e alterações
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Atividades de aprovação
          </p>
          <p className="mt-3 text-3xl font-bold text-emerald-600">
            {approvalEvents}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Decisões registradas
          </p>
        </div>
      </section>

      {/* PESQUISA */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          Consultar histórico
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Pesquisar atividade
            </label>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Usuário, ação ou documento..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Tipo de atividade
            </label>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
            >
              <option value="Todas">Todas</option>
              <option value="Documento">Documento</option>
              <option value="Revisão">Revisão</option>
              <option value="Aprovação">Aprovação</option>
              <option value="Sistema">Sistema</option>
            </select>
          </div>
        </div>
      </section>

      {/* HISTÓRICO */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-900">
            Histórico de atividades
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {filteredEvents.length} atividade(s) encontrada(s)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Data e hora</th>
                <th className="px-5 py-4">Usuário</th>
                <th className="px-5 py-4">Atividade</th>
                <th className="px-5 py-4">Documento</th>
                <th className="px-5 py-4">Categoria</th>
                <th className="px-5 py-4">Detalhes</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredEvents.map((event) => (
                <tr key={event.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    {event.date}
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-800">
                    {event.user}
                  </td>
                  <td className="px-5 py-4 text-gray-700">
                    {event.action}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {event.document || "—"}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {event.category}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {event.details}
                  </td>
                </tr>
              ))}

              {filteredEvents.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="mx-auto max-w-md">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="26"
                          height="26"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 8v4l2 2" />
                          <circle cx="12" cy="12" r="10" />
                        </svg>
                      </div>

                      <h3 className="mt-4 font-semibold text-gray-800">
                        Nenhuma atividade registrada
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        O histórico de auditoria aparecerá aqui quando
                        houver atividades registradas no sistema.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
