// Q09 (Assignment 3 — Operation 8):
// Business question: Generate a monthly maintenance cost report per car for Q4 2026
// (October–December 2026), joining car details via $lookup and showing the top 10 highest-cost cars.
// Operators covered: $gte, $lte, $lookup (follows reference maintenance -> cars), $group, sort, limit.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q09_monthly_report_lookup.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const report = targetDb.maintenance.aggregate([
  {
    $match: {
      date: {
        $gte: ISODate("2026-10-01T00:00:00Z"),
        $lte: ISODate("2026-12-31T23:59:59Z"),
      },
      status: "completed",
    },
  },
  {
    $group: {
      _id: "$carId",
      serviceCount: { $sum: 1 },
      totalMaintenanceCost: { $sum: "$cost" },
    },
  },
  {
    $lookup: {
      from: "cars",
      localField: "_id",
      foreignField: "_id",
      as: "carInfo",
    },
  },
  { $unwind: "$carInfo" },
  {
    $project: {
      _id: 0,
      carId: "$_id",
      plateNumber: "$carInfo.plateNumber",
      car: { $concat: ["$carInfo.make", " ", "$carInfo.model"] },
      branch: "$carInfo.branch.name",
      serviceCount: 1,
      totalMaintenanceCost: 1,
    },
  },
  { $sort: { totalMaintenanceCost: -1 } },
  { $limit: 10 },
]).toArray();

printjson(report);
