// Q01 (Assignment 3 — Operation 1):
// Business question: Which sedans at Astana Airport are available for 12–15 January 2027,
// cheapest first (top 10)?
// Operators covered: $in, $lt, $gt, $lookup (follows reference cars -> rentals), projection, sort, limit.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q01_search_available_cars.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const branchId = ObjectId("6760a1b2c3d4e5f600000001"); // Astana Airport
const fromDate = ISODate("2027-01-12T10:00:00Z");
const toDate = ISODate("2027-01-15T10:00:00Z");

const result = targetDb.cars.aggregate([
  {
    $match: {
      currentBranchId: branchId,
      category: "sedan",
      status: { $in: ["available", "rented"] },
    },
  },
  {
    $lookup: {
      from: "rentals",
      localField: "_id",
      foreignField: "carId",
      as: "overlappingRentals",
      pipeline: [
        {
          $match: {
            status: { $in: ["reserved", "active"] },
            startDate: { $lt: toDate },
            endDate: { $gt: fromDate },
          },
        },
        { $limit: 1 },
      ],
    },
  },
  { $match: { overlappingRentals: { $size: 0 } } },
  { $sort: { dailyRate: 1 } },
  { $limit: 10 },
  {
    $project: {
      _id: 1,
      make: 1,
      model: 1,
      year: 1,
      plateNumber: 1,
      dailyRate: 1,
      "branch.name": 1,
      "specs.transmission": 1,
    },
  },
]).toArray();

printjson(result);
