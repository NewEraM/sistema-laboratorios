
"use client";

import { useMemo, useState } from "react";
import { useLabControl } from "../context/LabControlContext";

export default function ArchivedPage() {
  const { documents, restoreDocument } = useLabControl();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");
  const [selected, setSelected] = useState<
    (typeof documents)[number] | null
  >(null);
  const [feedback, setFeedback] = useState("");

  const archivedDocuments = documents.filter(
    (document) => document.status === "Arquivado"
  );

  const categories = Array.from(
    new Set(archivedDocuments.map((document) => document.category))
  );

  const filteredDocuments = useMemo(() => {
    return archivedDocuments.filter((document) => {
      const term = search.toLowerCase();

      const matchesSearch =
        document.code.toLowerCase().includes(term) ||
        document.name.toLowerCase().includes(term) ||
        document.responsible.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === "Todas" ||
        document.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [documents, search, categoryFilter]);

  function handleRestore(id: string) {
    const document = documents.find((item) => item.id === id);

    if (!document) {
      setFeedback("Documento não encontrado.");
      return;
    }

    const success = restoreDocument(id);

    if (!success) {
      setFeedback("Não foi possível restaurar o documento.");
      return;
    }

    setSelected(null);
    setFeedback(
      `Documento ${document.code} restaurado com sucesso.`
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-9">
      {/* CABEÇALHO */}
      <section>
        <h1 className="text-2xl font-bold text-gray-900">
          Documentos arquivados
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Consulte e restaure documentos retirados de circulação.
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
            type="button"
            onClick={() => setFeedback("")}
            className="font-semibold"
          >
            Fechar
          </button>
        </div>
      )}

      {/* INDICADORES */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total de documentos arquivados
          </p>
          <p className="mt-3 text-3xl font-bold text-gray-900">
            {archivedDocuments.length}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Registros disponíveis no arquivo
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Categorias arquivadas
          </p>
          <p className="mt-3 text-3xl font-bold text-blue-700">
            {categories.length}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Tipos de documentos registrados
          </p>
        </div>
      </section>

      {/* PESQUISA */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          Pesquisar documentos arquivados
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Pesquisar
            </label>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Código, nome ou responsável..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Categoria
            </label>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
            >
              <option value="Todas">Todas</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* TABELA */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-900">
            Arquivo de documentos
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {filteredDocuments.length} documento(s) encontrado(s)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Documento</th>
                <th className="px-5 py-4">Categoria</th>
                <th className="px-5 py-4">Versão</th>
                <th className="px-5 py-4">Arquivado em</th>
                <th className="px-5 py-4">Responsável</th>
                <th className="px-5 py-4">Ação</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredDocuments.map((document) => (
                <tr key={document.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800">
                      {document.code}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {document.name}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {document.category}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {document.version}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {document.updated}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {document.responsible}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelected(document)}
                        className="font-semibold text-blue-700 hover:text-blue-900"
                      >
                        Consultar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRestore(document.id)}
                        className="font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        Restaurar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredDocuments.length === 0 && (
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
                          <path d="M3 7h5l2 2h11v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <path d="M3 7V5a2 2 0 0 1 2-2h4l2 2h6" />
                        </svg>
                      </div>

                      <h3 className="mt-4 font-semibold text-gray-800">
                        Nenhum documento arquivado
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">
                        Os documentos arquivados aparecerão aqui
                        quando forem registrados no sistema.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* CONSULTA DO DOCUMENTO */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Detalhes do documento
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

            <div className="mt-6 space-y-4 rounded-lg bg-gray-50 p-4 text-sm">
              <p><strong>Categoria:</strong> {selected.category}</p>
              <p><strong>Versão:</strong> {selected.version}</p>
              <p><strong>Responsável:</strong> {selected.responsible}</p>
              <p><strong>Data de arquivamento:</strong> {selected.updated}</p>
              <p><strong>Descrição:</strong> {selected.description || "Não informada"}</p>
              <p><strong>Observações:</strong> {selected.notes || "Nenhuma"}</p>
              <p><strong>Arquivo:</strong> {selected.fileName || "Não anexado"}</p>
            </div>

            <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
