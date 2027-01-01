// Q05 (Assignment 3 — Operation 4):
// Business question: Show customer Aidos Nurlanov's non-cancelled rental history,
// newest first, limited to the 5 most recent bookings (with car details from Extended Reference).
// Operators covered: $ne, projection, sort, limit.
// Usage: mongosh "$MONGODB_URI" queries/midterm/q05_customer_rental_history.js

const targetDb = db.getSiblingDB(process.env.MONGODB_DB || "car_rental");

const custId = ObjectId("6760a1b2c3d4e5f60200002a"); // #42 Aidos Nurlanov

const history = targetDb.rentals
  .find(
    {
      customerId: custId,
      status: { $ne: "cancelled" },
    },
    {
      _id: 1,
      status: 1,
      startDate: 1,
      endDate: 1,
      days: 1,
      totalPrice: 1,
      paymentStatus: 1,
      car: 1,
    }
  )
  .sort({ startDate: -1 })
  .limit(5)
  .toArray();

printjson(history);
