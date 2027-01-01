// schema/create_collections.js
// Creates all 5 collections for the Car Rental & Fleet database with strict $jsonSchema validators.
// Safe to run repeatedly on an empty or existing database (recreates collections cleanly).
// Usage: mongosh "$MONGODB_URI" schema/create_collections.js

const dbName = process.env.MONGODB_DB || "car_rental";
const targetDb = db.getSiblingDB(dbName);

print(`Initializing database: ${dbName}`);

// Drop existing collections so the script can be re-run cleanly from scratch
["branches", "cars", "customers", "rentals", "maintenance"].forEach((name) => {
  if (targetDb.getCollectionNames().includes(name)) {
    targetDb.getCollection(name).drop();
    print(`Dropped existing collection: ${name}`);
  }
});

// 1. branches
targetDb.createCollection("branches", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "code",
        "name",
        "city",
        "address",
        "location",
        "phone",
        "openingHours",
        "capacity",
        "isActive",
        "createdAt",
      ],
      properties: {
        _id: { bsonType: "objectId" },
        code: { bsonType: "string", minLength: 3, maxLength: 16 },
        name: { bsonType: "string", minLength: 2, maxLength: 100 },
        city: { bsonType: "string", minLength: 2, maxLength: 60 },
        address: {
          bsonType: "object",
          required: ["street", "postalCode", "country"],
          properties: {
            street: { bsonType: "string", minLength: 3 },
            postalCode: { bsonType: "string", minLength: 4, maxLength: 12 },
            country: { bsonType: "string", minLength: 2 },
          },
        },
        location: {
          bsonType: "object",
          required: ["type", "coordinates"],
          properties: {
            type: { enum: ["Point"] },
            coordinates: {
              bsonType: "array",
              minItems: 2,
              maxItems: 2,
              items: { bsonType: "number" },
            },
          },
        },
        phone: { bsonType: "string", pattern: "^\\+[0-9]{10,15}$" },
        openingHours: { bsonType: "string", minLength: 5 },
        capacity: { bsonType: "number", minimum: 1, maximum: 500 },
        isActive: { bsonType: "bool" },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

// 2. customers
targetDb.createCollection("customers", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "fullName",
        "email",
        "phone",
        "driverLicense",
        "membershipTier",
        "totalRentals",
        "isVerified",
        "createdAt",
      ],
      properties: {
        _id: { bsonType: "objectId" },
        fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
        email: { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
        phone: { bsonType: "string", pattern: "^\\+[0-9]{10,15}$" },
        driverLicense: {
          bsonType: "object",
          required: ["number", "category", "expiresAt"],
          properties: {
            number: { bsonType: "string", minLength: 5, maxLength: 20 },
            category: { enum: ["A", "B", "C", "D"] },
            expiresAt: { bsonType: "date" },
          },
        },
        membershipTier: { enum: ["standard", "silver", "gold"] },
        totalRentals: { bsonType: "number", minimum: 0 },
        isVerified: { bsonType: "bool" },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

// 3. cars
targetDb.createCollection("cars", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "vin",
        "plateNumber",
        "make",
        "model",
        "year",
        "category",
        "dailyRate",
        "currency",
        "mileageKm",
        "status",
        "currentBranchId",
        "branch",
        "specs",
        "stats",
      ],
      properties: {
        _id: { bsonType: "objectId" },
        vin: { bsonType: "string", minLength: 17, maxLength: 17 },
        plateNumber: { bsonType: "string", minLength: 4, maxLength: 16 },
        make: { bsonType: "string", minLength: 2, maxLength: 40 },
        model: { bsonType: "string", minLength: 1, maxLength: 50 },
        year: { bsonType: "number", minimum: 2015, maximum: 2027 },
        category: { enum: ["economy", "sedan", "suv", "luxury", "van"] },
        dailyRate: { bsonType: "number", minimum: 1 },
        currency: { enum: ["KZT"] },
        mileageKm: { bsonType: "number", minimum: 0 },
        status: { enum: ["available", "rented", "maintenance", "retired"] },
        currentBranchId: { bsonType: "objectId" },
        branch: {
          bsonType: "object",
          required: ["_id", "name", "city"],
          properties: {
            _id: { bsonType: "objectId" },
            name: { bsonType: "string", minLength: 2 },
            city: { bsonType: "string", minLength: 2 },
          },
        },
        specs: {
          bsonType: "object",
          required: ["transmission", "fuel", "seats", "engineLiters", "color"],
          properties: {
            transmission: { enum: ["automatic", "manual"] },
            fuel: { enum: ["petrol", "diesel", "hybrid", "electric"] },
            seats: { bsonType: "number", minimum: 2, maximum: 9 },
            engineLiters: { bsonType: "number", minimum: 0, maximum: 8 },
            color: { bsonType: "string", minLength: 2 },
          },
        },
        stats: {
          bsonType: "object",
          required: ["totalRentals", "maintenanceCount", "maintenanceCostTotal"],
          properties: {
            totalRentals: { bsonType: "number", minimum: 0 },
            maintenanceCount: { bsonType: "number", minimum: 0 },
            maintenanceCostTotal: { bsonType: "number", minimum: 0 },
          },
        },
        recentMaintenance: {
          bsonType: "array",
          maxItems: 5,
          items: {
            bsonType: "object",
            required: ["_id", "date", "type", "cost", "mileageKm"],
            properties: {
              _id: { bsonType: "objectId" },
              date: { bsonType: "date" },
              type: { enum: ["oil_change", "tire_swap", "brake_pads", "inspection", "repair"] },
              cost: { bsonType: "number", minimum: 0 },
              mileageKm: { bsonType: "number", minimum: 0 },
            },
          },
        },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

// 4. rentals
targetDb.createCollection("rentals", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "status",
        "carId",
        "car",
        "customerId",
        "customer",
        "pickupBranchId",
        "returnBranchId",
        "startDate",
        "endDate",
        "days",
        "dailyRateAtBooking",
        "totalPrice",
        "currency",
        "paymentStatus",
        "createdAt",
      ],
      properties: {
        _id: { bsonType: "objectId" },
        status: { enum: ["reserved", "active", "completed", "cancelled"] },
        carId: { bsonType: "objectId" },
        car: {
          bsonType: "object",
          required: ["_id", "make", "model", "plateNumber"],
          properties: {
            _id: { bsonType: "objectId" },
            make: { bsonType: "string", minLength: 2 },
            model: { bsonType: "string", minLength: 1 },
            plateNumber: { bsonType: "string", minLength: 4 },
          },
        },
        customerId: { bsonType: "objectId" },
        customer: {
          bsonType: "object",
          required: ["_id", "fullName", "phone"],
          properties: {
            _id: { bsonType: "objectId" },
            fullName: { bsonType: "string", minLength: 2 },
            phone: { bsonType: "string", pattern: "^\\+[0-9]{10,15}$" },
          },
        },
        pickupBranchId: { bsonType: "objectId" },
        returnBranchId: { bsonType: "objectId" },
        startDate: { bsonType: "date" },
        endDate: { bsonType: "date" },
        days: { bsonType: "number", minimum: 1, maximum: 365 },
        dailyRateAtBooking: { bsonType: "number", minimum: 1 },
        totalPrice: { bsonType: "number", minimum: 1 },
        currency: { enum: ["KZT"] },
        startMileageKm: { bsonType: "number", minimum: 0 },
        endMileageKm: { bsonType: "number", minimum: 0 },
        paymentStatus: { enum: ["pending", "paid", "refunded"] },
        createdAt: { bsonType: "date" },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

// 5. maintenance
targetDb.createCollection("maintenance", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "carId",
        "branchId",
        "date",
        "type",
        "status",
        "description",
        "mileageKm",
        "cost",
        "currency",
        "performedBy",
      ],
      properties: {
        _id: { bsonType: "objectId" },
        carId: { bsonType: "objectId" },
        branchId: { bsonType: "objectId" },
        date: { bsonType: "date" },
        type: { enum: ["oil_change", "tire_swap", "brake_pads", "inspection", "repair"] },
        status: { enum: ["scheduled", "in_progress", "completed"] },
        description: { bsonType: "string", minLength: 3 },
        mileageKm: { bsonType: "number", minimum: 0 },
        cost: { bsonType: "number", minimum: 0 },
        currency: { enum: ["KZT"] },
        performedBy: { bsonType: "string", minLength: 2 },
        nextDueMileageKm: { bsonType: "number", minimum: 0 },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

// Unique & core operational indexes (matching Assignment 3)
targetDb.branches.createIndex({ code: 1 }, { unique: true });
targetDb.branches.createIndex({ city: 1, isActive: 1 });
targetDb.customers.createIndex({ email: 1 }, { unique: true });
targetDb.customers.createIndex({ phone: 1 });
targetDb.cars.createIndex({ vin: 1 }, { unique: true });
targetDb.cars.createIndex({ plateNumber: 1 }, { unique: true });
targetDb.cars.createIndex({ currentBranchId: 1, category: 1, dailyRate: 1, status: 1 });
targetDb.rentals.createIndex({ carId: 1, status: 1, startDate: 1, endDate: 1 });
targetDb.rentals.createIndex({ customerId: 1, startDate: -1 });
targetDb.rentals.createIndex({ status: 1, returnBranchId: 1 });
targetDb.rentals.createIndex({ startDate: 1, carId: 1 });
targetDb.maintenance.createIndex({ carId: 1, date: -1 });
targetDb.maintenance.createIndex({ date: 1, carId: 1 });

print("Successfully created 5 collections with strict $jsonSchema validators and indexes.");
