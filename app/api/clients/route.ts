import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Client from "@/lib/models/Client";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    let query = {};
    if (search) {
      const regex = new RegExp(search, "i");
      query = {
        $or: [{ name: regex }, { lastName: regex }, { email: regex }, { phone: regex }],
      };
    }

    const clients = await Client.find(query).sort({ name: 1 });
    return NextResponse.json(clients);
  } catch {
    return NextResponse.json({ error: "Erro ao buscar clientes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, lastName } = body;

    if (!name || !lastName) {
      return NextResponse.json({ error: "Nome e sobrenome sao obrigatorios" }, { status: 400 });
    }

    await connectDB();
    const client = await Client.create(body);
    return NextResponse.json(client, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao criar cliente" }, { status: 500 });
  }
}
