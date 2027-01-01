// Q04 (Assignment 3 — Operation 3):
// Business question: Display the car details page for Toyota Camry (512 ABC 01),
// including specs, branch snapshot, lifetime stats, and last 5 maintenance records in one read.
// Operators covered: findOne, projection (single-document read using Subset + Extended Ref + Computed).
// Usage: mongosh "$MONGODB_URI" queries/midterm/q04_view_car_details.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const carPage = targetDb.cars.findOne(
  { _id: ObjectId("6760a1b2c3d4e5f601000001") },
  {
    vin: 1,
    plateNumber: 1,
    make: 1,
    model: 1,
    year: 1,
    category: 1,
    dailyRate: 1,
    status: 1,
    mileageKm: 1,
    specs: 1,
    branch: 1,
    stats: 1,
    recentMaintenance: 1,
  }
);

printjson(carPage);
