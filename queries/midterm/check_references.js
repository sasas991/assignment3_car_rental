// queries/midterm/check_references.js
// Verifies referential integrity across all collections using $lookup.
// Every count below must be 0 (no orphaned documents).
// Usage: mongosh "$MONGODB_URI" queries/midterm/check_references.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const checks = [
  { col: "cars", field: "currentBranchId", foreign: "branches", label: "cars.currentBranchId -> branches._id" },
  { col: "rentals", field: "carId", foreign: "cars", label: "rentals.carId -> cars._id" },
  { col: "rentals", field: "customerId", foreign: "customers", label: "rentals.customerId -> customers._id" },
  { col: "rentals", field: "pickupBranchId", foreign: "branches", label: "rentals.pickupBranchId -> branches._id" },
  { col: "rentals", field: "returnBranchId", foreign: "branches", label: "rentals.returnBranchId -> branches._id" },
  { col: "maintenance", field: "carId", foreign: "cars", label: "maintenance.carId -> cars._id" },
  { col: "maintenance", field: "branchId", foreign: "branches", label: "maintenance.branchId -> branches._id" },
];

let totalOrphans = 0;

for (const c of checks) {
  const res = targetDb.getCollection(c.col).aggregate([
    {
      $lookup: {
        from: c.foreign,
        localField: c.field,
        foreignField: "_id",
        as: "matched",
      },
    },
    { $match: { matched: { $size: 0 } } },
    { $count: "orphans" },
  ]).toArray();

  const count = res.length > 0 ? res[0].orphans : 0;
  totalOrphans += count;
  print(`${c.label}: ${count} orphaned documents`);
}

print(`\nTotal orphaned references: ${totalOrphans}`);
