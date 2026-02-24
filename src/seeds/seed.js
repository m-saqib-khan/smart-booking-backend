import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/User.js";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";
import { connectDB } from "../config/db.js";

dotenv.config({ path: "./.env" });

const users = [
  {
    name: "Admin User",
    email: "admin@smartbooking.com",
    password: "Admin@123",
    role: "admin",
  },
  {
    name: "John Traveler",
    email: "john@example.com",
    password: "Password@123",
    role: "user",
  },
];

const rooms = [
  {
    title: "Royal Ocean Suite",
    description:
      "Luxury ocean-facing suite with private balcony, king bed, smart controls, and complimentary breakfast.",
    pricePerNight: 320,
    maxGuests: 3,
    amenities: ["Ocean View", "King Bed", "Breakfast", "Wi-Fi", "Mini Bar"],
    images: [
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427",
    ],
    availability: true,
  },
  {
    title: "Executive City Room",
    description:
      "Elegant city-view room with work desk, premium linens, rain shower, and complimentary high-speed internet.",
    pricePerNight: 190,
    maxGuests: 2,
    amenities: ["City View", "Work Desk", "Rain Shower", "Wi-Fi"],
    images: [
      "https://images.unsplash.com/photo-1568495248636-6432b97bd949",
      "https://images.unsplash.com/photo-1578683010236-d716f9a3f461",
    ],
    availability: true,
  },
  {
    title: "Family Grand Deluxe",
    description:
      "Spacious family room with two queen beds, lounge area, entertainment system, and child-friendly amenities.",
    pricePerNight: 270,
    maxGuests: 5,
    amenities: ["2 Queen Beds", "Lounge", "Smart TV", "Wi-Fi", "Kids Kit"],
    images: [
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a",
    ],
    availability: true,
  },
];

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([User.deleteMany(), Room.deleteMany(), Booking.deleteMany()]);

    const createdUsers = await User.insertMany(users);
    const createdRooms = await Room.insertMany(rooms);

    const sampleBooking = {
      user: createdUsers[1]._id,
      room: createdRooms[0]._id,
      checkInDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      checkOutDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      totalPrice: createdRooms[0].pricePerNight * 3,
      paymentStatus: "paid",
      bookingStatus: "confirmed",
      paymentIntentId: "pi_seed_dummy",
    };

    await Booking.create(sampleBooking);

    console.log("Database seeded successfully");
    console.log("Admin login: admin@smartbooking.com / Admin@123");
    console.log("User login: john@example.com / Password@123");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedData();
