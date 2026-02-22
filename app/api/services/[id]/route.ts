import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Service from "@/lib/models/Service";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();

    const service = await Service.findByIdAndUpdate(id, body, { new: true });
    if (!service) {
      return NextResponse.json({ error: "Servico nao encontrado" }, { status: 404 });
    }

    return NextResponse.json(service);
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar servico" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();

    const service = await Service.findByIdAndDelete(id);
    if (!service) {
      return NextResponse.json({ error: "Servico nao encontrado" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir servico" }, { status: 500 });
  }
}
