import Image from "next/image";
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Gestão documental",
    description:
      "Centralize documentos e acompanhe cada etapa do ciclo de vida em um único ambiente.",
    icon: "▤",
  },
  {
    number: "02",
    title: "Revisões organizadas",
    description:
      "Estruture o processo de revisão, registre solicitações de ajustes e acompanhe o andamento.",
    icon: "↻",
  },
  {
    number: "03",
    title: "Aprovações controladas",
    description:
      "Organize decisões e mantenha o fluxo de aprovação claro para cada responsável.",
    icon: "✓",
  },
  {
    number: "04",
    title: "Rastreabilidade",
    description:
      "Tenha uma visão estruturada do histórico de alterações e das atividades documentais.",
    icon: "◷",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fc] text-slate-900">
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
       <Link href="/" className="flex items-center">
  <Image
    src="/labcontrol-logo.png"
    alt="LabControl - Gestão documental"
    width={220}
    height={104}
    priority
    className="h-12 w-auto object-contain"
  />
</Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="#funcionalidades" className="transition hover:text-blue-700">
            Funcionalidades
          </a>
          <a href="#sobre" className="transition hover:text-blue-700">
            Sobre o sistema
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:inline-flex"
          >
            Acessar sistema
          </Link>
          <Link
            href="#sobre"
            className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/20 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-800"
          >
            Conhecer o sistema
          </Link>
        </div>
      </header>

      <section className="relative">
        <div className="pointer-events-none absolute -right-40 -top-20 h-[500px] w-[500px] rounded-full bg-blue-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 top-40 h-[400px] w-[400px] rounded-full bg-indigo-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 pb-24 pt-20 lg:grid-cols-2 lg:px-10 lg:pb-32 lg:pt-28">
          <div className="animate-fade-up">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-xs font-semibold text-blue-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Plataforma de gestão documental
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Controle seus documentos.
              <span className="mt-2 block text-blue-700">
                Simplifique seus processos.
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-lg leading-8 text-slate-600">
              Uma plataforma para organizar documentos, estruturar revisões,
              acompanhar aprovações e dar mais visibilidade aos processos
              do seu laboratório.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/dashboard"
                className="rounded-xl bg-blue-700 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-blue-700/20 transition duration-300 hover:-translate-y-1 hover:bg-blue-800"
              >
                Explorar plataforma →
              </Link>
              <a
                href="#funcionalidades"
                className="rounded-xl border border-slate-200 bg-white px-7 py-4 text-sm font-semibold text-slate-700 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:text-blue-700"
              >
                Conhecer funcionalidades
              </a>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4 text-sm text-slate-500">
              <span>✓ Fluxos organizados</span>
              <span>✓ Gestão centralizada</span>
              <span>✓ Rastreabilidade documental</span>
            </div>
          </div>

          <div className="animate-scale-in">
            <div className="relative rounded-3xl border border-slate-200/80 bg-white p-4 shadow-2xl shadow-slate-300/50 sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Visão geral
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Painel de controle documental
                  </p>
                </div>
                <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                  LabControl
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 py-6">
                {[
                  ["Documentos", "Centralizados"],
                  ["Revisões", "Organizadas"],
                  ["Aprovações", "Controladas"],
                  ["Auditoria", "Rastreável"],
                ].map(([title, description], index) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:bg-blue-50/50"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg text-blue-700 shadow-sm">
                      {["▤", "↻", "✓", "◷"][index]}
                    </div>
                    <p className="text-sm font-bold text-slate-800">{title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-700">
                    Fluxo documental
                  </p>
                  <span className="text-xs text-slate-400">
                    Etapas do processo
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-between gap-2">
                  {["Criação", "Revisão", "Aprovação"].map((step, index) => (
                    <div key={step} className="flex flex-1 items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                        {index + 1}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-600 sm:text-xs">
                        {step}
                      </span>
                      {index !== 2 && (
                        <div className="h-px flex-1 bg-slate-200" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-center text-[10px] text-slate-400">
                Ilustração conceitual da plataforma
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="funcionalidades" className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
              Funcionalidades
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Tudo conectado em um só fluxo.
            </h2>
            <p className="mt-5 leading-7 text-slate-500">
              Ferramentas para tornar a gestão documental mais clara,
              organizada e rastreável.
            </p>
          </div>

          <div className="stagger-children mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="interactive-card rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-700">
                    {feature.icon}
                  </div>
                  <span className="text-xs font-bold text-slate-300">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-7 text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="sobre" className="bg-slate-950 py-24 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 px-6 md:flex-row md:items-center lg:px-10">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
              LabControl
            </span>
            <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              Mais clareza e controle para a gestão do seu laboratório.
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              Uma experiência centralizada para acompanhar o ciclo
              documental e organizar as responsabilidades de cada etapa.
            </p>
          </div>
          <Link
            href="/login"
            className="shrink-0 rounded-xl bg-blue-600 px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:-translate-y-1 hover:bg-blue-500"
          >
            Acessar plataforma →
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row lg:px-4">
          <p>© 2026 LabControl. Todos os direitos reservados.</p>
          <p>Gestão e controle documental.</p>
        </div>
      </footer>
    </main>
  );
}
