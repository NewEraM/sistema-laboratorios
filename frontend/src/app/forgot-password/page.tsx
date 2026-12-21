
"use client";

import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim()) {
      setError("Informe seu endereço de e-mail.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Digite um endereço de e-mail válido.");
      return;
    }

    setError("");
    setSubmitted(true);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-700 text-xl font-bold text-white shadow-lg shadow-blue-200">
              L
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold text-gray-900">
                LabControl
              </h1>
              <p className="text-xs text-gray-500">
                Gestão documental
              </p>
            </div>
          </Link>
        </div>

        <section className="rounded-2xl border border-gray-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
          {!submitted ? (
            <>
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-2xl text-blue-700">
                ✉
              </div>

              <h2 className="text-2xl font-bold text-gray-900">
                Esqueceu sua senha?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Informe o e-mail associado à sua conta. Você poderá
                receber instruções para redefinir sua senha.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    E-mail cadastrado
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800"
                >
                  Enviar link de recuperação
                </button>
              </form>
            </>
          ) : (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-3xl text-emerald-600">
                ✓
              </div>

              <h2 className="mt-5 text-2xl font-bold text-gray-900">
                Solicitação registrada!
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                A solicitação de recuperação para{" "}
                <strong className="text-gray-700">{email}</strong>{" "}
                foi registrada nesta demonstração.
              </p>

              <p className="mt-3 text-xs leading-5 text-gray-400">
                O envio real do e-mail será habilitado quando o
                backend de autenticação estiver integrado.
              </p>

              <button
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
                className="mt-6 text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                Tentar outro e-mail
              </button>
            </div>
          )}

          <div className="mt-7 border-t border-gray-100 pt-6 text-center">
            <Link
              href="/login"
              className="text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              ← Voltar para o login
            </Link>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          © 2026 LabControl. Todos os direitos reservados.
        </p>
      </div>
    </main>
  );
}
