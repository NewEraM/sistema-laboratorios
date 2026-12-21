"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginTab = "login" | "register";

type LoginApiResponse = {
  authenticated?: boolean;
  detail?: string;
};

export default function LoginPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<LoginTab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password) {
      setError("Preencha seu e-mail e sua senha para continuar.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Informe um endereço de e-mail válido.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as LoginApiResponse;

      if (!response.ok) {
        setError(
          data.detail ||
            (response.status === 503
              ? "O serviço de autenticação está indisponível. Tente novamente."
              : "Não foi possível entrar. Confira suas credenciais."),
        );
        return;
      }

      if (data.authenticated !== true) {
        setError("O servidor não confirmou a autenticação. Tente novamente.");
        return;
      }

      // Remove only the old demonstration profile; the JWT remains in its HttpOnly cookie.
      window.localStorage.removeItem("labcontrol-user");
      window.localStorage.removeItem("labcontrol-users");

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Não foi possível conectar ao LabControl. Verifique sua conexão e tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeTab(tab: LoginTab) {
    setActiveTab(tab);
    setError("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7fb] px-5 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center justify-center">
            <Image
              src="/labcontrol-logo.png"
              alt="LabControl"
              width={400}
              height={180}
              priority
              className="h-24 w-auto object-contain"
            />
          </Link>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-200/50">
          <div className="grid grid-cols-2 border-b border-gray-100">
            <button
              type="button"
              onClick={() => changeTab("login")}
              aria-pressed={activeTab === "login"}
              className={`px-4 py-4 text-sm font-semibold transition ${
                activeTab === "login"
                  ? "border-b-2 border-blue-700 bg-blue-50/50 text-blue-700"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              Entrar
            </button>

            <button
              type="button"
              onClick={() => changeTab("register")}
              aria-pressed={activeTab === "register"}
              className={`px-4 py-4 text-sm font-semibold transition ${
                activeTab === "register"
                  ? "border-b-2 border-blue-700 bg-blue-50/50 text-blue-700"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              Criar conta
            </button>
          </div>

          <div className="p-7 sm:p-9">
            {activeTab === "login" ? (
              <>
                <div className="mb-7">
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    Bem-vindo de volta!
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Entre com suas credenciais para acessar o sistema.
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      E-mail
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="seuemail@exemplo.com"
                      autoComplete="email"
                      required
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className="text-sm font-semibold text-gray-700"
                      >
                        Senha
                      </label>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-semibold text-blue-700 hover:text-blue-900"
                      >
                        Esqueceu a senha?
                      </Link>
                    </div>

                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Digite sua senha"
                        autoComplete="current-password"
                        required
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-20 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        className="absolute inset-y-0 right-3 text-xs font-semibold text-gray-500 hover:text-blue-700"
                      >
                        {showPassword ? "Ocultar" : "Mostrar"}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? "Entrando..." : "Entrar no sistema"}
                  </button>
                </form>
              </>
            ) : (
              <div className="py-2">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-2xl text-blue-700">
                  <span aria-hidden="true">✉</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                  Acesso por convite
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  O cadastro público ainda não está disponível. Para acessar o
                  LabControl, solicite ao administrador da sua instituição um
                  convite de usuário.
                </p>
                <button
                  type="button"
                  onClick={() => changeTab("login")}
                  className="mt-6 w-full rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  Voltar para entrar
                </button>
              </div>
            )}

            <div className="mt-7 border-t border-gray-100 pt-6 text-center">
              <Link
                href="/"
                className="text-sm font-medium text-gray-500 transition hover:text-blue-700"
              >
                ← Voltar para a página inicial
              </Link>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-gray-400">
          © 2026 LabControl. Todos os direitos reservados.
        </p>
      </div>
    </main>
  );
}
