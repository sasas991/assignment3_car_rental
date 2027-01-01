// Q06 (Assignment 3 — Operations 1 & 7):
// Business question: Find automatic cars in Astana or Almaty that cost at most 40,000 KZT/day,
// have more than 4 seats, are not retired/in maintenance, and are neither manual nor economy-tier
// with mileage over 80,000 km — return top 10 by price.
// Operators covered: filter on embedded fields ("branch.city", "specs.transmission", "specs.seats"),
// comparison ($gt, $lte, $in, $ne) and logical ($and, $or, $not, $nor), projection, sort, limit.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q06_filter_embedded_and_logical.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const cars = targetDb.cars
  .find(
    {
      $and: [
        { $or: [{ "branch.city": "Astana" }, { "branch.city": "Almaty" }] },
        { dailyRate: { $lte: 40000 } },
        { "specs.seats": { $gt: 4 } },
        { "specs.transmission": { $in: ["automatic"] } },
        { status: { $ne: "retired" } },
        { mileageKm: { $not: { $gt: 80000 } } },
        { $nor: [{ status: "maintenance" }, { category: "luxury" }] },
      ],
    },
    {
      _id: 0,
      plateNumber: 1,
      make: 1,
      model: 1,
      category: 1,
      dailyRate: 1,
      mileageKm: 1,
      "branch.city": 1,
      "branch.name": 1,
      "specs.transmission": 1,
      "specs.fuel": 1,
      "specs.seats": 1,
    }
  )
  .sort({ dailyRate: 1, mileageKm: 1 })
  .limit(10)
  .toArray();

printjson(cars);
