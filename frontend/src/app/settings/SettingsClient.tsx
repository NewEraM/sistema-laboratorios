"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

type SettingsTab =
  | "perfil"
  | "usuarios"
  | "permissoes"
  | "preferencias"
  | "sistema";

type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  isPlatformAdmin: boolean;
  emailVerified: boolean;
  avatarUrl: string | null;
};

type ApiUser = {
  id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  is_platform_admin: boolean;
  email_verified: boolean;
  avatar_url?: string | null;
};

const tabs: {
  id: SettingsTab;
  label: string;
  description: string;
}[] = [
  { id: "perfil", label: "Perfil", description: "Informações da conta" },
  { id: "usuarios", label: "Usuários", description: "Gerenciamento de acessos" },
  { id: "permissoes", label: "Permissões", description: "Papéis e responsabilidades" },
  { id: "preferencias", label: "Preferências", description: "Personalização do sistema" },
  { id: "sistema", label: "Sobre o sistema", description: "Informações do LabControl" },
];

const roles = [
  {
    name: "Administrador da instituição",
    description: "Administra usuários, papéis e recursos da própria instituição.",
  },
  {
    name: "Gestor de laboratório",
    description: "Coordena a operação dos laboratórios e seus recursos.",
  },
  {
    name: "Gestor da qualidade",
    description: "Acompanha revisões, aprovações, qualidade e auditorias.",
  },
  {
    name: "Técnico",
    description: "Executa atividades operacionais e registra informações.",
  },
  {
    name: "Visualizador",
    description: "Consulta as informações às quais recebeu acesso.",
  },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("perfil");
  const [notifications, setNotifications] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [editedName, setEditedName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameMessage, setNameMessage] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState("");

async function saveName() {
  const fullName = editedName.trim();

  if (fullName.length < 2 || fullName.length > 150) {
    setNameMessage("O nome deve ter entre 2 e 150 caracteres.");
    return;
  }

  setSavingName(true);
  setNameMessage("");

  try {
    const response = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: fullName,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Não foi possível atualizar o nome.");
    }

    setUser((current) =>
      current ? { ...current, fullName: data.full_name } : current,
    );

    setEditedName(data.full_name);
    setNameMessage("Nome atualizado com sucesso.");

    window.dispatchEvent(new Event("labcontrol:profile-updated"));
  } catch (error) {
    setNameMessage(
      error instanceof Error
        ? error.message
        : "Erro ao atualizar o nome.",
    );
  } finally {
    setSavingName(false);
  }
}
  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (response.status === 401) {
          if (!cancelled) {
            setUser(null);
            setProfileError("Sua sessão não está ativa. Entre novamente no sistema.");
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Não foi possível consultar os dados da conta.");
        }

        const data = (await response.json()) as ApiUser;

        if (!cancelled) {
          setUser({
            id: data.id,
            fullName: data.full_name,
            email: data.email,
            isActive: data.is_active,
            isPlatformAdmin: data.is_platform_admin,
            emailVerified: data.email_verified,
            avatarUrl: data.avatar_url ? "/api/auth/avatar" : null,
          });
          setEditedName(data.full_name);
          setProfileError("");
        }
      } catch (error) {
        console.error("Não foi possível carregar o perfil:", error);
        if (!cancelled) {
          setProfileError("Não foi possível carregar seu perfil. Tente novamente.");
        }
      } finally {
        if (!cancelled) {
          setLoadingUser(false);
        }
      }
    }

    void loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

function handleAvatarSelection(file: File | undefined) {
  setAvatarMessage("");

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    setAvatarMessage("Utilize uma imagem JPEG, PNG ou WebP.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setAvatarMessage("A imagem deve ter no máximo 5 MB.");
    return;
  }

  setSelectedAvatar(file);
  setAvatarPreview(URL.createObjectURL(file));
}

async function uploadAvatar() {
  if (!selectedAvatar) return;

  setSavingAvatar(true);
  setAvatarMessage("");

  try {
    const formData = new FormData();
    formData.append("file", selectedAvatar);

    const response = await fetch("/api/auth/avatar", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Não foi possível salvar a foto.");
    }

    setUser((previous) =>
      previous
        ? {
            ...previous,
            avatarUrl: result.avatar_url
              ? `/api/auth/avatar?v=${Date.now()}`
              : null,
          }
        : previous,
    );
    window.dispatchEvent(new Event("labcontrol:profile-updated"));
    setSelectedAvatar(null);
    setAvatarPreview(null);
    setAvatarMessage("Foto de perfil atualizada com sucesso.");
  } catch (error) {
    setAvatarMessage(
      error instanceof Error
        ? error.message
        : "Erro ao enviar a foto.",
    );
  } finally {
    setSavingAvatar(false);
  }
}

async function removeAvatar() {
  setSavingAvatar(true);
  setAvatarMessage("");

  try {
    const response = await fetch("/api/auth/avatar", {
      method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Não foi possível remover a foto.");
    }

    setUser((previous) =>
      previous
        ? { ...previous, avatarUrl: null }
        : previous,
    );
    window.dispatchEvent(new Event("labcontrol:profile-updated"));

    setSelectedAvatar(null);
    setAvatarPreview(null);
    setAvatarMessage("Foto de perfil removida.");
  } catch (error) {
    setAvatarMessage(
      error instanceof Error
        ? error.message
        : "Erro ao remover a foto.",
    );
  } finally {
    setSavingAvatar(false);
  }
}
  const initials =
    user?.fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U";

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 md:p-9">
      <section>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerencie as informações e preferências do LabControl.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Navegação */}
        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
          <nav className="space-y-1" aria-label="Seções de configurações">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={`w-full rounded-lg px-4 py-3 text-left transition ${
                  activeTab === tab.id
                    ? "bg-blue-50 text-blue-800"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <span className="block text-sm font-semibold">{tab.label}</span>
                <span className="mt-1 block text-xs opacity-75">
                  {tab.description}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Conteúdo */}
        <section className="min-w-0 lg:col-span-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            {/* PERFIL */}
            {activeTab === "perfil" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Meu perfil</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Informações pessoais e dados da sua conta.
                  </p>
                </div>

                {loadingUser ? (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-500">
                    Carregando informações da conta...
                  </div>
                ) : user ? (
                  <>
                    {/* Identificação */}
                    <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-6 sm:flex-row sm:text-left">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-blue-200 bg-blue-100 text-2xl font-bold text-blue-700">
  {avatarPreview || user?.avatarUrl ? (
    <Image
      src={avatarPreview || user!.avatarUrl!}
      alt="Foto de perfil"
      width={96}
      height={96}
      unoptimized
      className="h-full w-full object-cover"
    />
  ) : (
    initials
  )}
</div>
<div className="flex flex-col gap-2">
  <label className="text-sm font-medium">
    Foto de perfil
  </label>

  <input
    type="file"
    accept="image/jpeg,image/png,image/webp"
    onChange={(event) =>
      handleAvatarSelection(event.target.files?.[0])
    }
    disabled={savingAvatar}
    className="block w-full text-sm"
  />

  <div className="flex flex-wrap gap-2">
    <button
      type="button"
      onClick={uploadAvatar}
      disabled={!selectedAvatar || savingAvatar}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
    >
      {savingAvatar ? "Salvando..." : "Salvar foto"}
    </button>

    <button
      type="button"
      onClick={removeAvatar}
      disabled={!user?.avatarUrl || savingAvatar}
      className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50"
    >
      Remover foto
    </button>
  </div>

  <p className="text-xs text-gray-500">
    Formatos JPEG, PNG ou WebP. Tamanho máximo: 5 MB.
  </p>

  {avatarMessage && (
    <p className="text-sm" role="status">
      {avatarMessage}
    </p>
  )}
</div>

                      <div className="min-w-0 text-center sm:text-left">
                        <h3 className="text-xl font-bold text-gray-900">
                          {user.fullName || "Usuário"}
                        </h3>
                        <p className="mt-1 break-all text-sm text-gray-500">
                          {user.email}
                        </p>
                        <span
                          className={`mt-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                            user.isActive
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-red-200 bg-red-50 text-red-700"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              user.isActive ? "bg-green-500" : "bg-red-500"
                            }`}
                          />
                          {user.isActive ? "Conta ativa" : "Conta inativa"}
                        </span>
                      </div>
                    </div>

                   {/* Informações */}
<div>
  <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
    Informações da conta
  </h3>

  <div className="grid gap-3 sm:grid-cols-2">
    {/* Nome completo */}
    <div className="space-y-2 sm:col-span-2">
      <label
        htmlFor="fullName"
        className="text-sm font-medium text-gray-700"
      >
        Nome completo
      </label>

      <input
        id="fullName"
        type="text"
        value={editedName}
        onChange={(event) => {
          setEditedName(event.target.value);
          setNameMessage("");
        }}
        maxLength={150}
        disabled={savingName}
        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        placeholder="Digite seu nome completo"
      />

      <button
        type="button"
        onClick={saveName}
        disabled={savingName || !editedName.trim()}
        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {savingName ? "Salvando..." : "Salvar nome"}
      </button>

      {nameMessage && (
        <p className="text-sm text-gray-600" role="status">
          {nameMessage}
        </p>
      )}
    </div>

    {/* Tipo de acesso */}
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="text-xs font-medium text-gray-500">
        Tipo de acesso
      </p>
      <p className="mt-2 break-words text-sm font-semibold text-gray-900">
        {user.isPlatformAdmin
          ? "Administrador da plataforma"
          : "Usuário institucional"}
      </p>
    </div>

    {/* E-mail */}
    <div className="rounded-lg border border-gray-200 p-4">
      <p className="text-xs font-medium text-gray-500">
        Endereço de e-mail
      </p>
      <p className="mt-2 break-all text-sm font-semibold text-gray-900">
        {user.email}
      </p>
    </div>

    {/* Identificador */}
    <div className="rounded-lg border border-gray-200 p-4 sm:col-span-2">
      <p className="text-xs font-medium text-gray-500">
        Identificador da conta
      </p>
      <p className="mt-2 break-all text-sm font-semibold text-gray-900">
        {user.id}
      </p>
    </div>
  </div>
</div>
                    {/* Verificação de e-mail */}
                    <div
                      className={`rounded-xl border p-4 ${
                        user.emailVerified
                          ? "border-green-200 bg-green-50"
                          : "border-amber-200 bg-amber-50"
                      }`}
                    >
                      <h3
                        className={`text-sm font-bold ${
                          user.emailVerified ? "text-green-900" : "text-amber-900"
                        }`}
                      >
                        Verificação de e-mail
                      </h3>
                      <p
                        className={`mt-1 text-sm ${
                          user.emailVerified ? "text-green-800" : "text-amber-800"
                        }`}
                      >
                        {user.emailVerified
                          ? "Seu endereço de e-mail está verificado."
                          : "Seu endereço de e-mail ainda não foi verificado."}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
                      ?
                    </div>
                    <h3 className="mt-3 font-semibold text-gray-800">
                      Nenhum usuário conectado
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {profileError ||
                        "Entre no sistema para visualizar as informações do seu perfil."}
                    </p>
                  </div>
                )}

                {/* Desenvolvedor */}
                <div className="border-t border-gray-100 pt-5">
                  <h3 className="font-semibold text-gray-900">
                    Sobre o desenvolvedor
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Desenvolvedor responsável pelo projeto LabControl.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <a
                      href="https://github.com/NewEraM"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900 text-white">
                        <svg
                          viewBox="0 0 24 24"
                          width="22"
                          height="22"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.64-1.24-1.64-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.06 1.15a10.65 10.65 0 0 1 5.57 0c2.12-1.45 3.06-1.15 3.06-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.52.4.35.75 1.03.75 2.08v3.09c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900">GitHub</p>
                        <p className="truncate text-xs text-gray-500">
                          github.com/NewEraM
                        </p>
                      </div>
                      <span className="ml-auto text-gray-400">↗</span>
                    </a>

                    <a
                      href="https://www.linkedin.com/in/guilherme-muniz-dev/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-700 text-lg font-bold text-white">
                        in
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900">
                          LinkedIn
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          guilherme-muniz-dev
                        </p>
                      </div>
                      <span className="ml-auto text-gray-400">↗</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* USUÁRIOS */}
            {activeTab === "usuarios" && (
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Gerenciamento de usuários
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Controle as contas que terão acesso ao LabControl.
                </p>

                <div className="mt-6 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                  <h3 className="font-semibold text-gray-800">
                    Gerenciamento ainda não disponível
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    A criação, aprovação e gerenciamento de contas serão
                    implementados junto ao backend.
                  </p>
                </div>
              </div>
            )}

            {/* PERMISSÕES */}
            {activeTab === "permissoes" && (
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Papéis e permissões
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Estrutura inicial de responsabilidades dos usuários.
                </p>

                <div className="mt-5 space-y-3">
                  {roles.map((role) => (
                    <div
                      key={role.name}
                      className="rounded-lg border border-gray-200 p-4"
                    >
                      <h3 className="font-semibold text-gray-900">
                        {role.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {role.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PREFERÊNCIAS */}
            {activeTab === "preferencias" && (
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Preferências
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Preferências gerais da interface.
                </p>

                <div className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-4">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      Notificações
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Preferência visual para notificações do sistema.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications}
                    onClick={() => setNotifications((value) => !value)}
                    className={`relative h-6 w-11 rounded-full transition ${
                      notifications ? "bg-blue-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        notifications ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
                <p className="mt-3 text-xs text-gray-400">
                  Esta opção é apenas visual nesta etapa. As notificações reais
                  serão conectadas ao backend.
                </p>
              </div>
            )}

            {/* SISTEMA */}
            {activeTab === "sistema" && (
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Sobre o LabControl
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Informações gerais da plataforma.
                </p>

                <div className="mt-6 rounded-xl bg-blue-50 p-5">
                  <p className="text-xl font-bold text-blue-900">
                    LabControl
                  </p>
                  <p className="mt-2 text-sm text-blue-800">
                    Plataforma integrada de gestão laboratorial e ERP.
                  </p>
                  <p className="mt-3 text-xs text-blue-700">
                    Projeto em desenvolvimento.
                  </p>
                </div>

                <div className="mt-5 divide-y divide-gray-100">
                  <div className="flex justify-between gap-4 py-3 text-sm">
                    <span className="text-gray-500">Aplicação</span>
                    <span className="font-medium text-gray-800">LabControl</span>
                  </div>
                  <div className="flex justify-between gap-4 py-3 text-sm">
                    <span className="text-gray-500">Interface</span>
                    <span className="font-medium text-gray-800">Next.js</span>
                  </div>
                  <div className="flex justify-between gap-4 py-3 text-sm">
                    <span className="text-gray-500">Estado do projeto</span>
                    <span className="font-medium text-amber-700">
                      Em desenvolvimento
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
