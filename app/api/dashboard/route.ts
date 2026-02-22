import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Appointment from "@/lib/models/Appointment";
import Collaborator from "@/lib/models/Collaborator";
import mongoose from "mongoose";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const collaboratorId = searchParams.get("collaborator");

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: "startDate e endDate sao obrigatorios" },
        { status: 400 }
      );
    }

    const start = new Date(startDate + "T00:00:00.000Z");
    const end = new Date(endDate + "T23:59:59.999Z");

    const matchStage: Record<string, unknown> = {
      date: { $gte: start, $lte: end },
    };

    if (collaboratorId && collaboratorId !== "all") {
      matchStage.collaborator = new mongoose.Types.ObjectId(collaboratorId);
    }

    // Total appointments
    const totalCount = await Appointment.countDocuments(matchStage);

    // By status
    const byStatus = await Appointment.aggregate([
      { $match: matchStage },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    // By day
    const byDay = await Appointment.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$date" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // By collaborator
    const byCollaborator = await Appointment.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: "$collaborator",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "collaborators",
          localField: "_id",
          foreignField: "_id",
          as: "collaboratorInfo",
        },
      },
      { $unwind: "$collaboratorInfo" },
      {
        $project: {
          name: {
            $concat: ["$collaboratorInfo.name", " ", "$collaboratorInfo.lastName"],
          },
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Revenue
    const revenueData = await Appointment.aggregate([
      { $match: { ...matchStage, status: { $ne: "cancelled" } } },
      {
        $lookup: {
          from: "services",
          localField: "service",
          foreignField: "_id",
          as: "serviceInfo",
        },
      },
      { $unwind: "$serviceInfo" },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$serviceInfo.price" },
        },
      },
    ]);

    const allCollaborators = await Collaborator.find({ active: true })
      .select("name lastName")
      .sort({ name: 1 });

    return NextResponse.json({
      total: totalCount,
      byStatus: byStatus.reduce(
        (acc, item) => {
          acc[item._id] = item.count;
          return acc;
        },
        {} as Record<string, number>
      ),
      byDay: byDay.map((d) => ({ date: d._id, count: d.count })),
      byCollaborator: byCollaborator.map((c) => ({
        name: c.name,
        count: c.count,
      })),
      revenue: revenueData[0]?.totalRevenue || 0,
      collaborators: allCollaborators.map((c) => ({
        _id: c._id,
        name: `${c.name} ${c.lastName}`,
      })),
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Erro ao buscar dados" }, { status: 500 });
  }
}
