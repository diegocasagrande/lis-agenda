import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Appointment from "@/lib/models/Appointment";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    await connectDB();

    if (body.date) {
      body.date = new Date(body.date + "T00:00:00.000Z");
    }

    const appointment = await Appointment.findByIdAndUpdate(id, body, { new: true })
      .populate("client", "name lastName")
      .populate("service", "name price durationMinutes")
      .populate("collaborator", "name lastName");

    if (!appointment) {
      return NextResponse.json({ error: "Agendamento nao encontrado" }, { status: 404 });
    }

    return NextResponse.json(appointment);
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar agendamento" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();

    const appointment = await Appointment.findByIdAndDelete(id);
    if (!appointment) {
      return NextResponse.json({ error: "Agendamento nao encontrado" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir agendamento" }, { status: 500 });
  }
}
