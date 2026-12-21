
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLabControl } from "../context/LabControlContext";

const categories = [
  "Todas",
  "Procedimento",
  "Instrução de Trabalho",
  "Registro",
  "Manual",
];

const statuses = [
  "Todos",
  "Publicado",
  "Em revisão",
  "Aguardando aprovação",
  "Ajustes solicitados",
  "Rascunho",
];

export default function DocumentsPage() {
  const { documents, sendToReview, archiveDocument } = useLabControl();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas");
  const [status, setStatus] = useState("Todos");
  const [feedback, setFeedback] = useState("");

  const activeDocuments = documents.filter(
    (doc) => doc.status !== "Arquivado"
  );

  const filteredDocuments = useMemo(() => {
    return activeDocuments.filter((doc) => {
      const matchesSearch =
        `${doc.code} ${doc.name} ${doc.responsible}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        category === "Todas" || doc.category === category;

      const matchesStatus =
        status === "Todos" || doc.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [documents, search, category, status]);

  const publishedCount = activeDocuments.filter(
    (doc) => doc.status === "Publicado"
  ).length;

  const processingCount = activeDocuments.filter(
    (doc) =>
      doc.status === "Em revisão" ||
      doc.status === "Aguardando aprovação" ||
      doc.status === "Ajustes solicitados"
  ).length;

  const statusColors: Record<string, string> = {
    Publicado: "bg-emerald-100 text-emerald-700",
    "Em revisão": "bg-blue-100 text-blue-700",
    "Aguardando aprovação": "bg-amber-100 text-amber-700",
    "Ajustes solicitados": "bg-orange-100 text-orange-700",
    Rascunho: "bg-gray-100 text-gray-700",
    Arquivado: "bg-gray-100 text-gray-500",
  };

  function handleArchive(id: string, code: string) {
    const confirmed = window.confirm(
      `Tem certeza que deseja arquivar o documento ${code}?`
    );

    if (!confirmed) return;

    const success = archiveDocument(id);

    if (!success) {
      setFeedback("Não foi possível arquivar o documento.");
      return;
    }

    setFeedback(`Documento ${code} arquivado com sucesso.`);
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-10">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Biblioteca de documentos
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Consulte, organize e acompanhe os documentos do laboratório.
            </p>
          </div>

          <Link
            href="/documents/new"
            className="rounded-lg bg-blue-700 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            + Novo documento
          </Link>
        </section>

        {feedback && (
          <div
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {feedback}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Documentos cadastrados",
              value: activeDocuments.length,
              color: "text-gray-900",
            },
            {
              label: "Documentos publicados",
              value: publishedCount,
              color: "text-emerald-700",
            },
            {
              label: "Em processamento",
              value: processingCount,
              color: "text-amber-600",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-bold text-gray-900">Pesquisa e filtros</h2>
            <p className="mt-1 text-sm text-gray-500">
              Encontre documentos por nome, código, categoria ou status.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="document-search"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Pesquisar
              </label>
              <input
                id="document-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nome, código ou responsável..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="document-category"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Categoria
              </label>
              <select
                id="document-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="document-status"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Status
              </label>
              <select
                id="document-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                {statuses.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("Todas");
                setStatus("Todos");
              }}
              className="text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              Limpar filtros
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
            <div>
              <h2 className="font-bold text-gray-900">
                Todos os documentos
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                {filteredDocuments.length} documento(s) encontrado(s)
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Código</th>
                  <th className="px-5 py-4 font-semibold">Documento</th>
                  <th className="px-5 py-4 font-semibold">Categoria</th>
                  <th className="px-5 py-4 font-semibold">Versão</th>
                  <th className="px-5 py-4 font-semibold">Responsável</th>
                  <th className="px-5 py-4 font-semibold">Atualização</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Ações</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredDocuments.length > 0 ? (
                  filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="transition hover:bg-gray-50">
                      <td className="whitespace-nowrap px-5 py-5 font-semibold text-gray-800">
                        {doc.code}
                      </td>

                      <td className="px-5 py-5 font-medium text-gray-800">
                        {doc.name}
                      </td>

                      <td className="px-5 py-5 text-gray-600">
                        {doc.category}
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-gray-600">
                        {doc.version}
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-gray-600">
                        {doc.responsible}
                      </td>

                      <td className="whitespace-nowrap px-5 py-5 text-gray-600">
                        {doc.updated}
                      </td>

                      <td className="whitespace-nowrap px-5 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusColors[doc.status] ??
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {doc.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-5">
                        <div className="flex items-center gap-2">
                          {(doc.status === "Rascunho" ||
                            doc.status === "Ajustes solicitados") && (
                            <button
                              type="button"
                              onClick={() => sendToReview(doc.id)}
                              className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-800"
                            >
                              Enviar para revisão
                            </button>
                          )}

                          {doc.status === "Em revisão" && (
                            <span className="text-xs text-blue-700">
                              Em análise
                            </span>
                          )}

                          {doc.status === "Aguardando aprovação" && (
                            <span className="text-xs text-amber-700">
                              Aguardando decisão
                            </span>
                          )}

                          {doc.status === "Publicado" && (
                            <span className="text-xs text-emerald-700">
                              Publicado
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleArchive(doc.id, doc.code)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                          >
                            Arquivar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
                        ▤
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-gray-800">
                        {activeDocuments.length === 0
                          ? "Sua biblioteca está vazia"
                          : "Nenhum documento encontrado"}
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                        {activeDocuments.length === 0
                          ? "Cadastre o primeiro documento para começar a organizar os arquivos do laboratório."
                          : "Não encontramos documentos com os filtros selecionados. Tente alterar sua pesquisa."}
                      </p>

                      {activeDocuments.length === 0 && (
                        <Link
                          href="/documents/new"
                          className="mt-5 inline-flex rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                        >
                          Cadastrar primeiro documento
                        </Link>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
