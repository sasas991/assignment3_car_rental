// Q02 (Assignment 3 — Operation 2):
// Business question: Create a new 3-day rental booking for Toyota Camry (512 ABC 01)
// by customer Aidos Nurlanov and increment the computed totalRentals counters.
// Operators covered: insertOne, $inc, writeConcern majority.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q02_create_rental_insert_one.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const carId = ObjectId("6760a1b2c3d4e5f601000001");
const custId = ObjectId("6760a1b2c3d4e5f60200002a"); // #42 Aidos Nurlanov
const branchId = ObjectId("6760a1b2c3d4e5f600000001");
const startDate = ISODate("2027-02-10T10:00:00Z");
const endDate = ISODate("2027-02-13T10:00:00Z");

const car = targetDb.cars.findOne({ _id: carId });
const customer = targetDb.customers.findOne({ _id: custId });

const overlap = targetDb.rentals.findOne({
  carId: carId,
  status: { $in: ["reserved", "active"] },
  startDate: { $lt: endDate },
  endDate: { $gt: startDate },
});

if (overlap) {
  print("Car is already booked for those dates.");
} else {
  const days = 3;
  const insertRes = targetDb.rentals.insertOne(
    {
      status: "reserved",
      carId: car._id,
      car: {
        _id: car._id,
        make: car.make,
        model: car.model,
        plateNumber: car.plateNumber,
      },
      customerId: customer._id,
      customer: {
        _id: customer._id,
        fullName: customer.fullName,
        phone: customer.phone,
      },
      pickupBranchId: branchId,
      returnBranchId: branchId,
      startDate: startDate,
      endDate: endDate,
      days: days,
      dailyRateAtBooking: car.dailyRate,
      totalPrice: days * car.dailyRate,
      currency: "KZT",
      paymentStatus: "pending",
      createdAt: new Date(),
    },
    { writeConcern: { w: "majority" } }
  );

  targetDb.cars.updateOne({ _id: carId }, { $inc: { "stats.totalRentals": 1 } });
  targetDb.customers.updateOne({ _id: custId }, { $inc: { totalRentals: 1 } });

  print("Created rental:");
  printjson(insertRes);
}
