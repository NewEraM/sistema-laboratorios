
"use client";

import { useMemo, useState } from "react";
import { useLabControl } from "../context/LabControlContext";

type ApprovalStatus =
  | "Aguardando aprovação"
  | "Aprovado"
  | "Ajustes solicitados";

export default function ApprovalsPage() {
  const {
    documents,
    approveDocument,
    requestAdjustments,
  } = useLabControl();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [justification, setJustification] = useState("");
  const [feedback, setFeedback] = useState("");

  // A página passa a utilizar os documentos compartilhados pelo contexto.
  const approvals = useMemo(() => {
    return documents
      .filter(
        (doc) =>
          doc.status === "Aguardando aprovação" ||
          doc.status === "Publicado" ||
          doc.status === "Ajustes solicitados"
      )
      .map((doc) => ({
        ...doc,
        approvalStatus: (
          doc.status === "Publicado"
            ? "Aprovado"
            : doc.status
        ) as ApprovalStatus,
      }));
  }, [documents]);

  const selected = approvals.find((doc) => doc.id === selectedId) ?? null;

  const filteredApprovals = useMemo(() => {
    return approvals.filter((approval) => {
      const term = search.toLowerCase();

      const matchesSearch =
        approval.code.toLowerCase().includes(term) ||
        approval.name.toLowerCase().includes(term) ||
        approval.responsible.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "Todos" ||
        approval.approvalStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [approvals, search, statusFilter]);

  const pending = approvals.filter(
    (item) => item.approvalStatus === "Aguardando aprovação"
  ).length;

  const approved = approvals.filter(
    (item) => item.approvalStatus === "Aprovado"
  ).length;

  const adjustments = approvals.filter(
    (item) => item.approvalStatus === "Ajustes solicitados"
  ).length;

  function decide(status: "Aprovado" | "Ajustes solicitados") {
    if (!selected) return;

    if (!justification.trim()) {
      setFeedback("Informe uma justificativa antes de registrar a decisão.");
      return;
    }

    if (status === "Aprovado") {
      approveDocument(selected.id);
    } else {
      requestAdjustments(selected.id, justification.trim());
    }

    setFeedback(
      status === "Aprovado"
        ? `O documento ${selected.code} foi aprovado.`
        : `Foram solicitados ajustes para ${selected.code}.`
    );

    setSelectedId(null);
    setJustification("");
  }

  const statusStyles: Record<ApprovalStatus, string> = {
    "Aguardando aprovação": "bg-blue-50 text-blue-700",
    Aprovado: "bg-emerald-50 text-emerald-700",
    "Ajustes solicitados": "bg-amber-50 text-amber-700",
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-9">
      <section>
        <h1 className="text-2xl font-bold text-gray-900">
          Aprovações de documentos
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Analise as versões revisadas e registre as decisões de aprovação.
        </p>
      </section>

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800"
        >
          {feedback}
          <button
            onClick={() => setFeedback("")}
            className="font-semibold"
          >
            Fechar
          </button>
        </div>
      )}

      {/* INDICADORES */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Aguardando aprovação</p>
          <p className="mt-3 text-3xl font-bold text-blue-700">
            {pending}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Aguardando decisão final
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Aprovados</p>
          <p className="mt-3 text-3xl font-bold text-emerald-600">
            {approved}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Decisões registradas
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Ajustes solicitados</p>
          <p className="mt-3 text-3xl font-bold text-amber-600">
            {adjustments}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Necessitam de correção
          </p>
        </div>
      </section>

      {/* FILTROS */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          Pesquisar aprovações
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Pesquisar
            </label>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Código, documento ou responsável..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Situação
            </label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
            >
              <option>Todos</option>
              <option>Aguardando aprovação</option>
              <option>Aprovado</option>
              <option>Ajustes solicitados</option>
            </select>
          </div>
        </div>
      </section>

      {/* LISTA DE APROVAÇÕES */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-900">
            Documentos para aprovação
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {filteredApprovals.length} documento(s) encontrado(s)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Documento</th>
                <th className="px-5 py-4">Categoria</th>
                <th className="px-5 py-4">Versão</th>
                <th className="px-5 py-4">Responsável</th>
                <th className="px-5 py-4">Atualizado em</th>
                <th className="px-5 py-4">Situação</th>
                <th className="px-5 py-4">Ação</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredApprovals.map((approval) => (
                <tr key={approval.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800">
                      {approval.code}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {approval.name}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {approval.category}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {approval.version}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {approval.responsible}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {approval.updated}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[approval.approvalStatus]}`}
                    >
                      {approval.approvalStatus}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => {
                        setSelectedId(approval.id);
                        setJustification("");
                        setFeedback("");
                      }}
                      className="font-semibold text-blue-700 hover:text-blue-900"
                    >
                      {approval.approvalStatus === "Aguardando aprovação"
                        ? "Analisar"
                        : "Detalhes"}
                    </button>
                  </td>
                </tr>
              ))}

              {filteredApprovals.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    Nenhum documento encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approval-dialog-title"
            className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="approval-dialog-title"
                  className="text-xl font-bold text-gray-900"
                >
                  {selected.approvalStatus === "Aguardando aprovação"
                    ? "Analisar aprovação"
                    : "Detalhes do documento"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {selected.code} — {selected.name}
                </p>
              </div>

              <button
                onClick={() => setSelectedId(null)}
                className="text-xl text-gray-400 hover:text-gray-700"
                aria-label="Fechar"
              >
                ×
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4 text-sm">
              <div>
                <p className="text-xs text-gray-500">Versão</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {selected.version}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Categoria</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {selected.category}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Responsável</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {selected.responsible}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Atualizado em</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {selected.updated}
                </p>
              </div>
            </div>

            {selected.approvalStatus !== "Aguardando aprovação" ? (
              <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-800">
                  Situação: {selected.approvalStatus}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  {selected.notes || "Nenhuma observação registrada no documento."}
                </p>
              </div>
            ) : (
              <>
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Justificativa da decisão *
                  </label>
                  <textarea
                    rows={5}
                    value={justification}
                    onChange={(event) =>
                      setJustification(event.target.value)
                    }
                    placeholder="Registre a justificativa da aprovação ou os ajustes necessários..."
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                  <button
                    onClick={() => decide("Ajustes solicitados")}
                    className="rounded-lg border border-amber-200 px-4 py-3 text-sm font-semibold text-amber-700 hover:bg-amber-50"
                  >
                    Solicitar ajustes
                  </button>

                  <button
                    onClick={() => decide("Aprovado")}
                    className="rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Aprovar documento
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
