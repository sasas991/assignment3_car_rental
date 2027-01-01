// Q10 (Assignment 3 — Operation 2 / Data Hygiene):
// Business question: Remove old cancelled rentals whose paymentStatus is still "pending"
// and that were created on or before 2026-09-01 (keeping paid/refunded financial records).
// Operators covered: deleteMany with $and and $lte.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q10_delete_cancelled_rentals.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const cutoff = ISODate("2026-09-01T00:00:00Z");

const filter = {
  $and: [
    { status: "cancelled" },
    { paymentStatus: "pending" },
    { createdAt: { $lte: cutoff } },
  ],
};

const toDeleteCount = targetDb.rentals.countDocuments(filter);
print(`Matching old unpaid cancelled rentals before delete: ${toDeleteCount}`);

const deleteRes = targetDb.rentals.deleteMany(filter);
printjson(deleteRes);
