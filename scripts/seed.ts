import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true, trim: true },
});

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI!);
    console.log("Connected to MongoDB");

    const User = mongoose.models.User || mongoose.model("User", UserSchema);

    const existingUser = await User.findOne({ email: "admin@lisbeauty.com" });
    if (existingUser) {
      console.log("Admin user already exists");
    } else {
      const passwordHash = await bcrypt.hash("123456", 12);
      await User.create({
        email: "admin@lisbeauty.com",
        passwordHash,
        name: "Admin",
      });
      console.log("Admin user created: admin@lisbeauty.com / 123456");
    }

    // Seed some default services
    const ServiceSchema = new mongoose.Schema({
      name: String,
      description: String,
      price: Number,
      durationMinutes: Number,
      active: Boolean,
    });

    const Service = mongoose.models.Service || mongoose.model("Service", ServiceSchema);
    const servicesCount = await Service.countDocuments();

    if (servicesCount === 0) {
      await Service.insertMany([
        {
          name: "Design de Sobrancelhas",
          description: "Modelagem e design personalizado de sobrancelhas",
          price: 50,
          durationMinutes: 30,
          active: true,
        },
        {
          name: "Micropigmentacao de Sobrancelhas",
          description: "Micropigmentacao fio a fio para sobrancelhas naturais",
          price: 350,
          durationMinutes: 120,
          active: true,
        },
        {
          name: "Micropigmentacao de Labios",
          description: "Micropigmentacao labial para labios com cor e contorno perfeitos",
          price: 400,
          durationMinutes: 120,
          active: true,
        },
      ]);
      console.log("Default services created");
    }

    await mongoose.disconnect();
    console.log("Seed complete!");
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();
