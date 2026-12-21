"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type Theme = "rawbone" | "arctic" | "sage" | "midnight" | "lavender";

type AuthUser = {
  id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  is_platform_admin: boolean;
  email_verified: boolean;
  avatar_url?: string | null;
};

const themes: { id: Theme; name: string; color: string }[] = [
  { id: "rawbone", name: "Raw Bone", color: "#EDE6D8" },
  { id: "arctic", name: "Arctic Blue", color: "#DCE8EF" },
  { id: "sage", name: "Sage Green", color: "#DDE5D8" },
  { id: "midnight", name: "Midnight", color: "#252B3A" },
  { id: "lavender", name: "Lavender", color: "#E8DFF0" },
];

const navigation = [
  {
    key: "documents",
    icon: "▤",
    label: "Documentos",
    options: [
      { label: "Todos os documentos", href: "/documents" },
      { label: "Novo documento", href: "/documents/new" },
      { label: "Revisões", href: "/reviews" },
      { label: "Aprovações", href: "/approvals" },
      { label: "Auditoria", href: "/audit" },
      { label: "Arquivados", href: "/archived" },
    ],
  },
  {
    key: "clients",
    icon: "♙",
    label: "Clientes",
    options: [
      { label: "Banco de clientes", href: "/clients" },
      { label: "Novo cliente", href: "/clients/new" },
      { label: "Contatos", href: "/clients/contacts" },
      { label: "Histórico de serviços", href: "/clients/services" },
      { label: "Documentos do cliente", href: "/clients/documents" },
    ],
  },
  {
    key: "nonconformities",
    icon: "⚠",
    label: "Não Conformidade",
    options: [
      { label: "Todas as ocorrências", href: "/nonconformities" },
      { label: "Registrar não conformidade", href: "/nonconformities/new" },
      { label: "Análise de causa", href: "/nonconformities/causes" },
      { label: "Plano de ação", href: "/nonconformities/actions" },
      { label: "Acompanhamento", href: "/nonconformities/tracking" },
      { label: "Encerradas", href: "/nonconformities/closed" },
    ],
  },
  {
    key: "budgets",
    icon: "▦",
    label: "Orçamentos",
    options: [
      { label: "Todos os orçamentos", href: "/budgets" },
      { label: "Novo orçamento", href: "/budgets/new" },
      { label: "Serviços e preços", href: "/budgets/services" },
      { label: "Aguardando aprovação", href: "/budgets/pending" },
      { label: "Aprovados", href: "/budgets/approved" },
      { label: "Histórico", href: "/budgets/history" },
    ],
  },
  {
    key: "finance",
    icon: "R$",
    label: "Financeiro",
    options: [
      { label: "Visão geral", href: "/finance" },
      { label: "Contas a receber", href: "/finance/receivables" },
      { label: "Contas a pagar", href: "/finance/payables" },
      { label: "Fluxo de caixa", href: "/finance/cash-flow" },
      { label: "Relatórios financeiros", href: "/finance/reports" },
    ],
  },
];

const publicRoutes = ["/", "/login", "/forgot-password"];

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AppShell({
  children,
}: {
  children: ReactNode;
}) {
  useEffect(() => {
  async function refreshProfile() {
    try {
      const response = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      if (!response.ok) return;

      const data: AuthUser = await response.json();

      setCurrentUser({
        ...data,
        avatar_url: data.avatar_url
          ? "/api/auth/avatar"
          : null,
      });
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
    }
  }

  window.addEventListener(
    "labcontrol:profile-updated",
    refreshProfile,
  );

  return () => {
    window.removeEventListener(
      "labcontrol:profile-updated",
      refreshProfile,
    );
  };
}, []);
  const pathname = usePathname();
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const [theme, setTheme] = useState<Theme>("rawbone");
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    if (publicRoutes.includes(pathname)) {
      setCurrentUser(null);
      setAuthError(null);
      setAuthLoading(false);
      return;
    }

    let cancelled = false;

    async function loadAuthenticatedUser() {
      setAuthLoading(true);
      setAuthError(null);

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        });

        if (response.status === 401) {
          if (!cancelled) {
            setCurrentUser(null);
            router.replace("/login");
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Não foi possível validar a sessão.");
        }

       const user = (await response.json()) as AuthUser;

if (!cancelled) {
  setCurrentUser({
    ...user,
    avatar_url: user.avatar_url
      ? "/api/auth/avatar"
      : null,
  });

  setLoggingOut(false);
}
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
        if (!cancelled) {
          setAuthError(
            "Não foi possível verificar sua sessão. Confira sua conexão e tente novamente.",
          );
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    }

    void loadAuthenticatedUser();

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("labcontrol-theme");

    if (themes.some((item) => item.id === savedTheme)) {
      setTheme(savedTheme as Theme);
    }
  }, []);

  useEffect(() => {
    const section = navigation.find((item) =>
      item.options.some(
        (option) =>
          pathname === option.href || pathname.startsWith(`${option.href}/`),
      ),
    );

    setActiveSection(section?.key ?? null);
  }, [pathname]);

  function changeTheme(newTheme: Theme) {
    setTheme(newTheme);
    localStorage.setItem("labcontrol-theme", newTheme);
    setThemeMenuOpen(false);
  }

  function openSection(key: string) {
    setActiveSection((previous) => (previous === key ? null : key));
  }

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Não foi possível encerrar a sessão.");
      }

      setCurrentUser(null);
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Erro ao sair:", error);
      setLoggingOut(false);
    }
  }

  if (publicRoutes.includes(pathname)) {
    return <>{children}</>;
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" />
          <p className="mt-4 text-sm font-medium text-gray-600">
            Verificando sua sessão...
          </p>
        </div>
      </main>
    );
  }

  if (authError || !currentUser) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
        <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-7 text-center shadow-sm">
          <h1 className="text-lg font-bold text-gray-900">
            Não foi possível carregar sua sessão
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            {authError ?? "Sua sessão não está disponível. Entre novamente."}
          </p>
          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="mt-5 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Ir para o login
          </button>
        </section>
      </main>
    );
  }

  const allOptions = navigation.flatMap((section) => section.options);
  const currentOption =
    allOptions.find((item) => item.href === pathname) ??
    allOptions.find((item) => pathname.startsWith(`${item.href}/`));

  const currentPage =
    pathname === "/dashboard"
      ? "Dashboard"
      : pathname === "/settings"
        ? "Configurações"
        : currentOption?.label ?? "LabControl";

  const activeNavigation = navigation.find(
    (item) => item.key === activeSection,
  );

  return (
    <div className="lab-shell min-h-screen" data-theme={theme}>
      <style>{`
        .lab-shell {
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        @keyframes sidebarSlideIn {
          from { opacity: 0; transform: translateX(-24px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes contentFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .sidebar-slide-in {
          animation: sidebarSlideIn 320ms cubic-bezier(.2,.8,.2,1) both;
        }

        .content-fade-in {
          animation: contentFadeIn 350ms ease-out both;
        }

        .modern-button {
          transition: transform 180ms ease, background-color 180ms ease,
            color 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
        }

        .modern-button:hover { transform: translateY(-2px); }
        .modern-button:active { transform: scale(.96); }

        .modern-button:focus-visible,
        .modern-link:focus-visible {
          outline: 3px solid var(--primary);
          outline-offset: 3px;
        }

        .nav-active {
          box-shadow: 0 5px 16px rgba(55,43,27,.12);
        }

        .sidebar-link {
          position: relative;
          transition: background-color 180ms ease, color 180ms ease,
            transform 180ms ease;
        }

        .sidebar-link:hover { transform: translateX(4px); }

        @media (prefers-reduced-motion: reduce) {
          .sidebar-slide-in, .content-fade-in { animation: none; }
          .modern-button, .sidebar-link { transition: none; }
        }
      `}</style>

      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto max-w-[1600px]">
          <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-8">
            <div className="flex min-w-0 items-center gap-5">
              <Link
                href="/dashboard"
                aria-label="Ir para o Dashboard"
                className="modern-button shrink-0"
              >
                <Image
                  src="/labcontrol-logo.png"
                  alt="LabControl"
                  width={300}
                  height={140}
                  priority
                  className="h-14 w-auto object-contain md:h-[68px]"
                />
              </Link>

              <Link
                href="/dashboard"
                className={`modern-button modern-link hidden items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold sm:flex ${
                  pathname === "/dashboard"
                    ? "nav-active border-blue-200 bg-blue-50 text-blue-700"
                    : "border-transparent text-gray-600 hover:border-gray-200 hover:bg-gray-50"
                }`}
              >
                <span className="text-lg">⌂</span>
                Dashboard
              </Link>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/settings"
                title="Configurações"
                aria-label="Configurações"
                className={`modern-button modern-link flex h-11 w-11 items-center justify-center rounded-xl border text-lg ${
                  pathname === "/settings"
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                ⚙
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setThemeMenuOpen((open) => !open)}
                  aria-expanded={themeMenuOpen}
                  aria-label="Selecionar tema"
                  className="modern-button flex h-11 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                >
                  🎨
                  <span className="hidden sm:inline">Aparência</span>
                  <span>⌄</span>
                </button>

                {themeMenuOpen && (
                  <div className="absolute right-0 top-14 z-50 w-64 rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
                    <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                      Escolha seu tema
                    </p>

                    {themes.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => changeTheme(item.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition hover:bg-gray-100 ${
                          theme === item.id
                            ? "bg-gray-100 font-bold text-gray-900"
                            : "text-gray-600"
                        }`}
                      >
                        <span
                          className="h-7 w-7 rounded-full border border-gray-300"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="flex-1">{item.name}</span>
                        {theme === item.id && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex min-w-0 items-center gap-2 border-l border-gray-200 pl-3 sm:gap-3 sm:pl-4">
                <Link
                  href="/settings"
                  aria-label="Abrir meu perfil"
                  title="Meu perfil"
                  className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-blue-200 bg-blue-100 text-sm font-bold text-blue-700"
                >
                  {currentUser.avatar_url ? (
                    // A API ainda precisa fornecer e armazenar avatar_url.
                    // Enquanto isso, exibimos as iniciais da conta.
                    <Image
                      src={currentUser.avatar_url}
                      alt={`Foto de ${currentUser.full_name}`}
                      width={40}
                      height={40}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(currentUser.full_name)
                  )}
                </Link>

                <Link
                  href="/settings"
                  className="hidden min-w-0 max-w-[180px] sm:block lg:max-w-[220px]"
                >
                  <p
                    title={currentUser.full_name}
                    className="truncate text-sm font-bold text-gray-800"
                  >
                    {currentUser.full_name}
                  </p>
                  <p
                    title={currentUser.email}
                    className="truncate text-xs text-gray-500"
                  >
                    {currentUser.email}
                  </p>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="modern-button shrink-0 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  {loggingOut ? "Saindo..." : "⏻"}
                </button>
              </div>
            </div>
          </div>

          <nav
            aria-label="Áreas principais"
            className="flex flex-nowrap gap-2 overflow-x-auto border-t border-gray-100 px-5 py-3 md:px-8"
          >
            {navigation.map((item) => {
              const selected = activeSection === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => openSection(item.key)}
                  aria-pressed={selected}
                  className={`modern-button flex shrink-0 items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
                    selected
                      ? "nav-active border-blue-200 bg-blue-600 text-white"
                      : "border-transparent bg-gray-50 text-gray-600 hover:border-gray-200 hover:bg-white hover:text-gray-900 hover:shadow-sm"
                  }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                  <span
                    className={`text-xs transition-transform ${selected ? "rotate-90" : ""}`}
                  >
                    ›
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] flex-col md:min-h-[calc(100vh-150px)] md:flex-row">
        {activeNavigation && (
          <aside
            key={activeNavigation.key}
            className="sidebar-slide-in w-full shrink-0 border-b border-gray-200 bg-white p-4 md:min-h-full md:w-[280px] md:border-b-0 md:border-r md:p-5"
          >
            <div className="mb-5 border-b border-gray-100 pb-5">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-600">
                Área de trabalho
              </p>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-gray-900">
                {activeNavigation.label}
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Acesse as funcionalidades desta área.
              </p>
            </div>

            <nav
              aria-label={`Menu de ${activeNavigation.label}`}
              className="flex flex-col gap-1.5"
            >
              {activeNavigation.options.map((item) => {
                const selected = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={selected ? "page" : undefined}
                    className={`sidebar-link modern-link flex items-center justify-between rounded-xl px-4 py-3.5 text-[13px] ${
                      selected
                        ? "bg-blue-50 font-semibold text-blue-700 shadow-sm"
                        : "font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <span>{item.label}</span>
                    {selected && (
                      <span className="text-base font-bold text-blue-600">
                        ›
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        <main className="min-w-0 flex-1">
          <div className="border-b border-gray-200 bg-white/60 px-5 py-6 md:px-8">
            <p className="text-[10px] font-bold tracking-[.18em] text-gray-400">
              LABCONTROL / {currentPage.toUpperCase()}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
              {currentPage}
            </h1>
          </div>

          <div className="content-fade-in">{children}</div>
        </main>
      </div>

      <footer className="border-t border-gray-200 bg-white px-5 py-5 text-center text-xs font-medium tracking-wide text-gray-400">
        LabControl <span className="mx-1">·</span> Gestão e controle laboratorial
      </footer>
    </div>
  );
}
