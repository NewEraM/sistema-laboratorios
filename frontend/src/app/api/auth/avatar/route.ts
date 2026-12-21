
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
    const response = await fetch(`${apiUrl}/auth/me/avatar`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { detail: "Não foi possível carregar a foto." },
        { status: response.status },
      );
    }

    const image = await response.arrayBuffer();

    return new NextResponse(image, {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { detail: "Não foi possível conectar ao servidor LabControl." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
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
    const formData = await request.formData();

    const response = await fetch(`${apiUrl}/auth/me/avatar`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
      cache: "no-store",
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "Não foi possível enviar a foto." },
      { status: 503 },
    );
  }
}

export async function DELETE() {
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
    const response = await fetch(`${apiUrl}/auth/me/avatar`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { detail: "Não foi possível remover a foto." },
      { status: 503 },
    );
  }
}
