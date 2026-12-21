
"use client";

import { useMemo, useState } from "react";
import PdfEditor from "../components/PdfEditor";
import { useLabControl } from "../context/LabControlContext";

export default function ReviewsPage() {
  const {
    documents,
    requestAdjustments,
    sendToApproval,
    sendToReview,
    updateDocument,
  } = useLabControl();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");

  const [selected, setSelected] = useState<
    (typeof documents)[number] | null
  >(null);

  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState("");

  const [activeEditor, setActiveEditor] = useState<{
    documentId: string;
    file: File;
  } | null>(null);

  // Documentos enviados para revisão
  const reviews = documents.filter(
    (doc) => doc.status === "Em revisão"
  );

  // Documentos aguardando correções
  const adjustmentDocuments = documents.filter(
    (doc) => doc.status === "Ajustes solicitados"
  );

  const pending = reviews.length;
  const adjustments = adjustmentDocuments.length;

  const awaitingApproval = documents.filter(
    (doc) => doc.status === "Aguardando aprovação"
  ).length;

  const filteredReviews = useMemo(() => {
    return reviews.filter((doc) => {
      const term = search.toLowerCase();

      const matchesSearch =
        `${doc.code} ${doc.name} ${doc.responsible}`
          .toLowerCase()
          .includes(term);

      const matchesStatus =
        statusFilter === "Todos" || doc.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [documents, search, statusFilter]);

  // Concluir revisão ou solicitar ajustes


function finishReview(action: "approve" | "adjustments") {
  if (!selected) {
    setFeedback("Nenhum documento foi selecionado.");
    return;
  }

  if (!comment.trim()) {
    setFeedback("Digite um parecer técnico antes de continuar.");
    return;
  }

  const success =
    action === "adjustments"
      ? requestAdjustments(selected.id, comment.trim())
      : sendToApproval(selected.id, comment.trim());

  if (!success) {
    setFeedback("Não foi possível atualizar o documento. Tente novamente.");
    return;
  }

  const message =
    action === "adjustments"
      ? `Ajustes solicitados para ${selected.code}. O documento retornou ao responsável.`
      : `Revisão concluída! ${selected.code} foi encaminhado para aprovação.`;

  setSelected(null);
  setComment("");
  setFeedback(message);
}


  // Abrir editor para corrigir documento

function openCorrectionEditor(
  documentId: string,
  file: File | undefined
) {
  if (!file) {
    setFeedback(
      "Este documento não possui um PDF anexado. Cadastre o documento com seu arquivo original."
    );
    return;
  }

  setActiveEditor({
    documentId,
    file,
  });
}

  // Salvar nova versão corrigida
  function submitCorrection(file: File) {
    if (!activeEditor) return;

    if (file.type !== "application/pdf") {
      setFeedback("O arquivo precisa estar no formato PDF.");
      return;
    }

    const document = documents.find(
      (doc) => doc.id === activeEditor.documentId
    );

    if (!document) {
      setFeedback("Documento não encontrado.");
      setActiveEditor(null);
      return;
    }

    const currentVersion = Number(
      document.version.replace("v", "")
    );

    const nextVersion = `v${(currentVersion + 0.1).toFixed(1)}`;

    updateDocument(document.id, {
      file,
      fileName: file.name,
      version: nextVersion,
      updated: new Date().toLocaleString("pt-BR"),
    });

    sendToReview(document.id);

    setActiveEditor(null);

    setFeedback(
      `Nova versão ${nextVersion} salva e enviada novamente para revisão.`
    );
  }

  const statusStyle = {
    "Em revisão": "bg-blue-100 text-blue-700",
    "Ajustes solicitados": "bg-orange-100 text-orange-700",
  };

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-9">

        {/* CABEÇALHO */}
        <section>
          <h1 className="text-2xl font-bold text-gray-900">
            Revisões de documentos
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Acompanhe as análises técnicas e registre os resultados das revisões.
          </p>
        </section>

        {/* FEEDBACK */}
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
            <p className="text-sm text-gray-500">Em revisão</p>

            <p className="mt-3 text-3xl font-bold text-blue-600">
              {pending}
            </p>

            <p className="mt-2 text-xs text-gray-500">
              Aguardando análise técnica
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Ajustes solicitados</p>

            <p className="mt-3 text-3xl font-bold text-orange-600">
              {adjustments}
            </p>

            <p className="mt-2 text-xs text-gray-500">
              Aguardando correção
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">
              Aguardando aprovação
            </p>

            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {awaitingApproval}
            </p>

            <p className="mt-2 text-xs text-gray-500">
              Revisões concluídas
            </p>
          </div>
        </section>

        {/* PENDÊNCIAS DE AJUSTES */}
        <section className="rounded-xl border border-orange-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Pendências de ajustes
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Documentos que precisam de correção pelos responsáveis.
              </p>
            </div>

            <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
              {adjustments}
            </span>
          </div>

          {adjustmentDocuments.length === 0 ? (
            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
              Nenhum documento aguardando correções.
            </p>
          ) : (
            <div className="space-y-3">
              {adjustmentDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-lg border border-orange-100 bg-orange-50/50 p-4"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {doc.code} — {doc.name}
                      </p>

                      <p className="mt-1 text-sm text-gray-600">
                        Responsável: {doc.responsible}
                      </p>

                      <p className="text-sm text-gray-600">
                        Versão: {doc.version}
                      </p>
                    </div>

                    <span className="h-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                      Aguardando correção
                    </span>
                  </div>

                  <div className="mt-4 rounded-lg border border-orange-200 bg-white p-3">
                    <p className="text-xs font-semibold uppercase text-gray-500">
                      Última atualização
                    </p>

                    <p className="mt-1 text-sm text-gray-700">
                      {doc.updated}
                    </p>
                  </div>


<div className="mt-4 flex justify-end">
  <button
    type="button"
    onClick={() => openCorrectionEditor(doc.id, doc.file)}
    className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
  >
    Abrir documento no editor
  </button>
</div>

                </div>
              ))}
            </div>
          )}
        </section>

        {/* PESQUISA */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-gray-900">
            Pesquisar revisões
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
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
              >
                <option>Todos</option>
                <option>Em revisão</option>
              </select>
            </div>
          </div>
        </section>

        {/* LISTA DE REVISÕES */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-bold text-gray-900">
              Lista de revisões
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {filteredReviews.length} revisão(ões) encontrada(s)
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Documento</th>
                  <th className="px-5 py-4">Categoria</th>
                  <th className="px-5 py-4">Versão</th>
                  <th className="px-5 py-4">Responsável</th>
                  <th className="px-5 py-4">Atualização</th>
                  <th className="px-5 py-4">Situação</th>
                  <th className="px-5 py-4">Ação</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredReviews.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {doc.code}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {doc.name}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doc.category}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doc.version}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doc.responsible}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {doc.updated}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyle["Em revisão"]
                        }`}
                      >
                        Em revisão
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(doc);
                          setComment("");
                          setFeedback("");
                        }}
                        className="font-semibold text-blue-700 hover:text-blue-900"
                      >
                        Analisar
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredReviews.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-sm text-gray-500"
                    >
                      Nenhum documento aguardando revisão.

                      <p className="mt-2 text-xs text-gray-400">
                        Envie um documento pela Biblioteca para iniciar uma revisão.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* PAINEL DE ANÁLISE */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-dialog-title"
              className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="review-dialog-title"
                    className="text-xl font-bold text-gray-900"
                  >
                    Analisar documento
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {selected.code} — {selected.name}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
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
                  <p className="text-xs text-gray-500">Responsável</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {selected.responsible}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Categoria</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {selected.category}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Atualização</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {selected.updated}
                  </p>
                </div>
              </div>

              {selected.file && (
                <div className="mt-4 rounded-lg border border-gray-200 p-3">
                  <p className="text-sm font-medium text-gray-700">
                    Arquivo: {selected.fileName}
                  </p>

                  <a
                    href={URL.createObjectURL(selected.file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Abrir PDF original
                  </a>
                </div>
              )}

              {!selected.file && (
                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  Este documento não possui um PDF disponível no demonstrativo.
                </p>
              )}

{feedback && (
  <div
    role="alert"
    className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
  >
    {feedback}
  </div>
)}

              <div className="mt-5">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Parecer técnico / comentários *
                </label>

                <textarea
                  rows={5}
                  value={comment}
                  onChange={(event) =>
                    setComment(event.target.value)
                  }
                  placeholder="Registre suas observações sobre o documento..."
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => finishReview("adjustments")}
                  className="rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Solicitar ajustes
                </button>

                <button
                  type="button"
                  onClick={() => finishReview("approve")}
                  className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Concluir revisão
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDITOR DE PDF */}
        {activeEditor && (
          <PdfEditor
            file={activeEditor.file}
            onClose={() => setActiveEditor(null)}
            onSave={submitCorrection}
          />
        )}
      </div>
    </main>
  );
}
