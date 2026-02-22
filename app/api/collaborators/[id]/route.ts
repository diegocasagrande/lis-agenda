import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Collaborator from "@/lib/models/Collaborator";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();

    const collaborator = await Collaborator.findByIdAndUpdate(id, body, { new: true });
    if (!collaborator) {
      return NextResponse.json({ error: "Colaborador nao encontrado" }, { status: 404 });
    }

    return NextResponse.json(collaborator);
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar colaborador" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();

    const collaborator = await Collaborator.findByIdAndDelete(id);
    if (!collaborator) {
      return NextResponse.json({ error: "Colaborador nao encontrado" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir colaborador" }, { status: 500 });
  }
}
