// Q03 (Assignment 3 — Operation 6):
// Business question: Schedule a batch of winter tire swaps / inspections for two cars
// at Astana Airport in one bulk write.
// Operators covered: insertMany.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q03_bulk_add_maintenance_insert_many.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const branchId = ObjectId("6760a1b2c3d4e5f600000001");
const car1 = targetDb.cars.findOne({ _id: ObjectId("6760a1b2c3d4e5f601000001") });
const car2 = targetDb.cars.findOne({ _id: ObjectId("6760a1b2c3d4e5f601000002") });

const records = [
  {
    carId: car1._id,
    branchId: branchId,
    date: ISODate("2027-01-05T09:00:00Z"),
    type: "inspection",
    status: "scheduled",
    description: "Pre-winter brake and battery inspection",
    mileageKm: car1.mileageKm,
    cost: 24000,
    currency: "KZT",
    performedBy: "AutoCare Service Center Astana",
    nextDueMileageKm: car1.mileageKm + 10000,
  },
  {
    carId: car2._id,
    branchId: car2.currentBranchId,
    date: ISODate("2027-01-06T11:30:00Z"),
    type: "oil_change",
    status: "scheduled",
    description: "Scheduled 5W-30 synthetic oil and filter service",
    mileageKm: car2.mileageKm,
    cost: 42000,
    currency: "KZT",
    performedBy: "Nomad Fleet Workshop",
    nextDueMileageKm: car2.mileageKm + 10000,
  },
];

const res = targetDb.maintenance.insertMany(records);
print("Inserted scheduled maintenance records:");
printjson(res);
