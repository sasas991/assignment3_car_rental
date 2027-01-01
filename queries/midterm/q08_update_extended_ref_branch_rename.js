// Q08 (Assignment 3 — Extended Reference Consistency Update):
// Business question: Rename branch AST-AIR from "Astana Airport" to "Astana Nursultan Nazarbayev Airport"
// and propagate the updated branch.name to every car referencing that branch.
// Operators covered: updateOne ($set) + updateMany ($set) keeping Extended Reference copies consistent.
// Failure note: If step 2 fails outside a transaction, branches holds the new name while cars.branch.name
// stays stale. Because branch renames are very rare, we can wrap both writes in a replica-set transaction
// or re-run step 2 idempotently from branches.name to heal any mismatch.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q08_update_extended_ref_branch_rename.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const branchId = ObjectId("6760a1b2c3d4e5f600000001");
const newBranchName = "Astana Nursultan Nazarbayev Airport";

// Step 1: Update authoritative branch document
const branchRes = targetDb.branches.updateOne(
  { _id: branchId },
  { $set: { name: newBranchName } }
);

// Step 2: Propagate copied branch.name to all cars at this branch (Extended Reference)
const carsRes = targetDb.cars.updateMany(
  { currentBranchId: branchId },
  { $set: { "branch.name": newBranchName } }
);

print("Updated branch and synchronized embedded cars.branch.name:");
printjson({ branchRes, carsRes });
