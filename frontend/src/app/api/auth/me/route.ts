
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const apiUrl = process.env.LABCONTROL_API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { detail: "Configuração da API não encontrada." },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("labcontrol_access_token")?.value;

  if (!token) {
    return NextResponse.json(
      { detail: "Sessão não encontrada." },
      { status: 401 },
    );
  }

  try {
    const response = await fetch(`${apiUrl}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (response.status === 401) {
      const result = NextResponse.json(
        { detail: "Sessão expirada ou inválida." },
        { status: 401 },
      );

      result.cookies.delete("labcontrol_access_token");
      return result;
    }

    if (!response.ok) {
      return NextResponse.json(
        { detail: "Não foi possível consultar a sessão." },
        { status: 502 },
      );
    }

    const user = await response.json();

    return NextResponse.json(user);
  } catch {
    return NextResponse.json(
      { detail: "Não foi possível conectar ao servidor LabControl." },
      { status: 503 },
    );
  }
}
export async function PATCH(request: Request) {
  const apiUrl = process.env.LABCONTROL_API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { detail: "Configuração da API não encontrada." },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("labcontrol_access_token")?.value;

  if (!token) {
    return NextResponse.json(
      { detail: "Sessão não encontrada." },
      { status: 401 },
    );
  }

  try {
    const body = await request.json();

    const response = await fetch(`${apiUrl}/auth/me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    if (response.status === 401) {
      const result = NextResponse.json(
        { detail: "Sessão expirada ou inválida." },
        { status: 401 },
      );

      result.cookies.delete("labcontrol_access_token");
      return result;
    }

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "Não foi possível conectar ao servidor LabControl." },
      { status: 503 },
    );
  }
}
