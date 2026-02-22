import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Service from "@/lib/models/Service";

export async function GET() {
  try {
    await connectDB();
    const services = await Service.find().sort({ name: 1 });
    return NextResponse.json(services);
  } catch {
    return NextResponse.json({ error: "Erro ao buscar servicos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, price, durationMinutes } = body;

    if (!name || price == null || !durationMinutes) {
      return NextResponse.json({ error: "Campos obrigatorios: nome, valor, duracao" }, { status: 400 });
    }

    await connectDB();
    const service = await Service.create({
      name,
      description: description || "",
      price: Number(price),
      durationMinutes: Number(durationMinutes),
      active: true,
    });

    return NextResponse.json(service, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erro ao criar servico" }, { status: 500 });
  }
}
