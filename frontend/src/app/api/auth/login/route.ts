
import { NextResponse } from "next/server";

type LoginResponse = {
  access_token: string;
  token_type: string;
};

export async function POST(request: Request) {
  const apiUrl = process.env.LABCONTROL_API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { detail: "Configuração da API não encontrada." },
      { status: 500 },
    );
  }

  let credentials: unknown;

  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json(
      { detail: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  if (
    typeof credentials !== "object" ||
    credentials === null ||
    !("email" in credentials) ||
    !("password" in credentials) ||
    typeof credentials.email !== "string" ||
    typeof credentials.password !== "string" ||
    !credentials.email.trim() ||
    !credentials.password
  ) {
    return NextResponse.json(
      { detail: "Informe um e-mail e uma senha válidos." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`${apiUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: credentials.email.trim(),
        password: credentials.password,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      if (response.status === 401) {
        return NextResponse.json(
          { detail: "E-mail ou senha incorretos." },
          { status: 401 },
        );
      }

      if (response.status >= 400 && response.status < 500) {
        return NextResponse.json(
          { detail: "Não foi possível validar as credenciais." },
          { status: response.status },
        );
      }

      return NextResponse.json(
        { detail: "O serviço de autenticação está indisponível." },
        { status: 502 },
      );
    }

    const data = (await response.json()) as LoginResponse;

    if (
      typeof data.access_token !== "string" ||
      !data.access_token ||
      data.token_type?.toLowerCase() !== "bearer"
    ) {
      return NextResponse.json(
        { detail: "Resposta inválida do serviço de autenticação." },
        { status: 502 },
      );
    }

    const result = NextResponse.json({
      authenticated: true,
    });

    result.cookies.set({
      name: "labcontrol_access_token",
      value: data.access_token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 60,
    });

    return result;
  } catch {
    return NextResponse.json(
      { detail: "Não foi possível conectar ao servidor LabControl." },
      { status: 503 },
    );
  }
}
