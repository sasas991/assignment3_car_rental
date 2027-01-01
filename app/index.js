// app/index.js
// Node.js application using the official MongoDB driver.
// Reads MONGODB_URI from environment (.env or shell) and executes:
//   1. READ  (Operation 3): Fetch a car details page (specs, branch, stats, last 5 maintenance records)
//   2. WRITE (Operation 6): Record a new maintenance entry and update cars.recentMaintenance ($slice: 5) + stats ($inc)
//
// Usage:
//   cd app && npm install
//   MONGODB_URI="mongodb://127.0.0.1:27017/car_rental" node index.js

const path = require("path");
try {
  require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });
} catch (_) {
  // dotenv is optional when MONGODB_URI is passed directly in the environment
}

const { MongoClient, ObjectId } = require("mongodb");

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || "car_rental";

if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI environment variable is not set. Copy .env.example to .env first.");
  process.exit(1);
}

async function getCarDetails(db, carId) {
  return db.collection("cars").findOne(
    { _id: carId },
    {
      projection: {
        plateNumber: 1,
        make: 1,
        model: 1,
        year: 1,
        dailyRate: 1,
        status: 1,
        mileageKm: 1,
        branch: 1,
        stats: 1,
        recentMaintenance: 1,
      },
    }
  );
}

async function recordMaintenance(db, carId, entry) {
  const maintenanceId = new ObjectId();
  const fullRecord = {
    _id: maintenanceId,
    carId,
    branchId: entry.branchId,
    date: entry.date,
    type: entry.type,
    status: "completed",
    description: entry.description,
    mileageKm: entry.mileageKm,
    cost: entry.cost,
    currency: "KZT",
    performedBy: entry.performedBy,
    nextDueMileageKm: entry.mileageKm + 10000,
  };

  // 1. Insert full record into unbounded maintenance collection
  await db.collection("maintenance").insertOne(fullRecord);

  // 2. Keep cars.recentMaintenance bounded to 5 items (Subset) & update computed stats
  await db.collection("cars").updateOne(
    { _id: carId },
    {
      $push: {
        recentMaintenance: {
          $each: [
            {
              _id: maintenanceId,
              date: entry.date,
              type: entry.type,
              cost: entry.cost,
              mileageKm: entry.mileageKm,
            },
          ],
          $sort: { date: -1 },
          $slice: 5,
        },
      },
      $inc: {
        "stats.maintenanceCount": 1,
        "stats.maintenanceCostTotal": entry.cost,
      },
    }
  );

  return maintenanceId;
}

async function main() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(MONGODB_DB);
    const carId = new ObjectId("6760a1b2c3d4e5f601000001"); // Toyota Camry (512 ABC 01)

    console.log("=== READ (Operation 3): Car details before maintenance ===");
    const before = await getCarDetails(db, carId);
    console.log(JSON.stringify(before, null, 2));

    console.log("\n=== WRITE (Operation 6): Recording a new oil_change maintenance ===");
    const newId = await recordMaintenance(db, carId, {
      branchId: before.branch._id,
      date: new Date(),
      type: "oil_change",
      description: "Routine synthetic oil change logged via Node.js app",
      mileageKm: before.mileageKm + 50,
      cost: 41000,
      performedBy: "AutoCare Service Center Astana",
    });
    console.log(`Inserted maintenance record: ${newId}`);

    console.log("\n=== READ (Operation 3): Car details after maintenance ===");
    const after = await getCarDetails(db, carId);
    console.log(`maintenanceCount: ${before.stats.maintenanceCount} -> ${after.stats.maintenanceCount}`);
    console.log(`maintenanceCostTotal: ${before.stats.maintenanceCostTotal} -> ${after.stats.maintenanceCostTotal}`);
    console.log(`recentMaintenance length (capped at 5): ${after.recentMaintenance.length}`);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
