
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLabControl } from "../../context/LabControlContext";

export default function NewDocumentPage() {
  const router = useRouter();
  const { addDocument, documents } = useLabControl();

  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    code: "",
    name: "",
    category: "",
    description: "",
    responsible: "",
    createdAt: "",
    notes: "",
  });

  function updateField(field: keyof typeof form, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!file) {
      setMessage("Selecione um arquivo PDF para continuar.");
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("O arquivo selecionado precisa estar no formato PDF.");
      return;
    }

    const codeExists = documents.some(
      (doc) => doc.code.trim().toLowerCase() === form.code.trim().toLowerCase()
    );

    if (codeExists) {
      setMessage("Já existe um documento cadastrado com esse código.");
      return;
    }

    addDocument({
      code: form.code.trim(),
      name: form.name.trim(),
      category: form.category,
      description: form.description,
      responsible: form.responsible.trim(),
      createdAt: form.createdAt,
      notes: form.notes,
      fileName: file.name,
      file,
    });

    router.push("/documents");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5 md:p-9">
      <section>
        <Link
          href="/documents"
          className="text-sm font-medium text-blue-700 hover:text-blue-900"
        >
          ← Voltar para documentos
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-gray-900">
          Cadastrar documento
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Preencha os dados e envie o arquivo do documento.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold text-gray-900">
              Identificação do documento
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Informações principais para identificação e classificação.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Código do documento *
              </label>
              <input
                required
                value={form.code}
                onChange={(e) => updateField("code", e.target.value)}
                placeholder="Ex.: POP-013"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Categoria *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Selecione uma categoria</option>
                <option value="Procedimento">Procedimento</option>
                <option value="Instrução de Trabalho">
                  Instrução de Trabalho
                </option>
                <option value="Manual">Manual</option>
                <option value="Registro">Registro</option>
                <option value="Formulário">Formulário</option>
                <option value="Política">Política</option>
                <option value="Outro">Outro</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Nome do documento *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Digite o nome completo do documento"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Descrição
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Descreva a finalidade e o conteúdo do documento..."
                className="w-full resize-y rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold text-gray-900">
              Responsabilidade e datas
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Identifique quem elaborou o documento e quando foi criado.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Responsável pela elaboração *
              </label>
              <input
                required
                value={form.responsible}
                onChange={(e) => updateField("responsible", e.target.value)}
                placeholder="Nome do responsável"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Data de criação *
              </label>
              <input
                required
                type="date"
                value={form.createdAt}
                onChange={(e) => updateField("createdAt", e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold text-gray-900">
              Arquivo do documento
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Selecione o arquivo PDF correspondente ao documento.
            </p>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-blue-400 hover:bg-blue-50">
            <span className="mb-3 text-4xl">📄</span>

            <span className="text-sm font-semibold text-gray-800">
              {file ? "Arquivo selecionado" : "Clique para selecionar um PDF"}
            </span>

            <span className="mt-2 text-xs text-gray-500">
              Formato aceito: PDF
            </span>

            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setMessage("");
              }}
            />
          </label>

          {file && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="text-2xl">📄</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-sm font-medium text-red-600 hover:text-red-800"
              >
                Remover
              </button>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-gray-900">
            Observações adicionais
          </h2>

          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            placeholder="Informações complementares..."
            className="w-full resize-y rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </section>

        {message && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {message}
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 pb-5 sm:flex-row">
          <Link
            href="/documents"
            className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Cancelar
          </Link>

          <button
            type="submit"
            className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            Cadastrar documento
          </button>
        </div>
      </form>
    </div>
  );
}
