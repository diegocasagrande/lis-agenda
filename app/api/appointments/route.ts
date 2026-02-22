import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Appointment from "@/lib/models/Appointment";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date");

    let query: Record<string, unknown> = {};

    if (dateStr) {
      const date = new Date(dateStr + "T00:00:00.000Z");
      const nextDay = new Date(date);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);

      query = {
        date: {
          $gte: date,
          $lt: nextDay,
        },
      };
    }

    const appointments = await Appointment.find(query)
      .populate("client", "name lastName")
      .populate("service", "name price durationMinutes")
      .populate("collaborator", "name lastName")
      .sort({ startTime: 1 });

    return NextResponse.json(appointments);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return NextResponse.json({ error: "Erro ao buscar agendamentos" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { client, service, collaborator, date, startTime, endTime } = body;

    if (!client || !service || !collaborator || !date || !startTime || !endTime) {
      return NextResponse.json(
        { error: "Todos os campos obrigatorios devem ser preenchidos" },
        { status: 400 }
      );
    }

    await connectDB();
    const appointment = await Appointment.create({
      client,
      service,
      collaborator,
      date: new Date(date + "T00:00:00.000Z"),
      startTime,
      endTime,
      notes: body.notes || "",
      status: body.status || "scheduled",
    });

    const populated = await Appointment.findById(appointment._id)
      .populate("client", "name lastName")
      .populate("service", "name price durationMinutes")
      .populate("collaborator", "name lastName");

    return NextResponse.json(populated, { status: 201 });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return NextResponse.json({ error: "Erro ao criar agendamento" }, { status: 500 });
  }
}
