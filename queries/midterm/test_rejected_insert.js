// queries/midterm/test_rejected_insert.js
// Demonstrates strict $jsonSchema validation rejecting an invalid document.
// Attempts to insert a car with: (1) invalid status "broken", (2) negative dailyRate,
// and (3) 6 items in recentMaintenance (violating maxItems: 5 from Assignment 3).
// Usage: mongosh "$MONGODB_URI" queries/midterm/test_rejected_insert.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const invalidCar = {
  vin: "JTDINVALID0000001",
  plateNumber: "999 ERR 01",
  make: "Toyota",
  model: "Camry",
  year: 2023,
  category: "sedan",
  dailyRate: -5000, // violates minimum: 1
  currency: "KZT",
  mileageKm: 15000,
  status: "broken", // violates enum: ["available", "rented", "maintenance", "retired"]
  currentBranchId: ObjectId("6760a1b2c3d4e5f600000001"),
  branch: {
    _id: ObjectId("6760a1b2c3d4e5f600000001"),
    name: "Astana Airport",
    city: "Astana",
  },
  specs: {
    transmission: "automatic",
    fuel: "petrol",
    seats: 5,
    engineLiters: 2.5,
    color: "white",
  },
  stats: {
    totalRentals: 0,
    maintenanceCount: 6,
    maintenanceCostTotal: 180000,
  },
  // 6 items violates maxItems: 5 promised in Assignment 3 (Subset pattern)
  recentMaintenance: Array.from({ length: 6 }, (_, idx) => ({
    _id: new ObjectId(),
    date: new Date("2026-12-01T10:00:00Z"),
    type: "oil_change",
    cost: 30000,
    mileageKm: 10000 + idx * 1000,
  })),
};

try {
  targetDb.cars.insertOne(invalidCar);
  print("ERROR: Document should have been rejected!");
} catch (err) {
  print("Validation rejected the document as expected:");
  print(err.message);
  if (err.errInfo && err.errInfo.details) {
    printjson(err.errInfo.details);
  }
}
