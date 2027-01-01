// data/import_insert_many.js
// Loads branches, cars, and customers into MongoDB using insertMany() (parsing Extended JSON).
// rentals.json and maintenance.json are loaded separately with mongoimport (see README.md).
// Usage: mongosh "$MONGODB_URI" data/import_insert_many.js

const fs = require("fs");
const path = require("path");

const dbName = process.env.MONGODB_DB || "car_rental";
const targetDb = db.getSiblingDB(dbName);
const dataDir = typeof __dirname !== "undefined" ? path.resolve(__dirname) : path.resolve("data");

const collectionsToLoad = ["branches", "cars", "customers"];

for (const colName of collectionsToLoad) {
  const filePath = path.join(dataDir, `${colName}.json`);
  const raw = fs.readFileSync(filePath, "utf8");
  const docs = EJSON.parse(raw);

  const result = targetDb.getCollection(colName).insertMany(docs, { ordered: true });
  print(`insertMany -> ${colName}: inserted ${Object.keys(result.insertedIds).length} documents`);
}
