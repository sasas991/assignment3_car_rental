// Q07 (Assignment 3 — Operation 5):
// Business question: Complete an active rental on vehicle return — mark rental completed,
// record end mileage, set car status back to "available", and increment car mileageKm.
// Operators covered: updateOne with $set and $inc.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q07_complete_rental_set_inc.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const activeRental = targetDb.rentals.findOne({ status: "active" });

if (!activeRental) {
  print("No active rental found to complete.");
} else {
  const drivenKm = 240;
  const startKm = activeRental.startMileageKm || 20000;
  const endKm = startKm + drivenKm;

  const rentalUpdate = targetDb.rentals.updateOne(
    { _id: activeRental._id, status: "active" },
    {
      $set: {
        status: "completed",
        paymentStatus: "paid",
        endMileageKm: endKm,
      },
    }
  );

  const carUpdate = targetDb.cars.updateOne(
    { _id: activeRental.carId },
    {
      $set: {
        status: "available",
        currentBranchId: activeRental.returnBranchId,
      },
      $inc: { mileageKm: drivenKm },
    }
  );

  print(`Completed rental ${activeRental._id} (+${drivenKm} km):`);
  printjson({ rentalUpdate, carUpdate });
}
