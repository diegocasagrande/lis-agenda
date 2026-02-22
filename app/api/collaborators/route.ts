import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Collaborator from "@/lib/models/Collaborator";

export async function GET() {
  try {
    await connectDB();
    const collaborators = await Collaborator.find().sort({ name: 1 });
    return NextResponse.json(collaborators);
  } catch {
    return NextResponse.json({ error: "Erro ao buscar colaboradores" }, { status: 500 });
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
    const collaborator = await Collaborator.create(body);
    return NextResponse.json(collaborator, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao criar colaborador" }, { status: 500 });
  }
}
