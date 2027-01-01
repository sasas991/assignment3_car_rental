# Car Rental & Fleet — MongoDB Database Project

**Course:** Advanced Databases (NoSQL) — RBDNoSQL 2217  
**Topic:** #15 — Car Rental and Fleet (`branches`, `cars`, `customers`, `rentals`, `maintenance`)  
**Team:** Aldiyar Kairollin, Ilya Koval (Group `SE-2539`)

## Prerequisites & Tool Versions

- **MongoDB Community Server:** 8.0+ (or 7.0+ / MongoDB Atlas Free M0)
- **mongosh:** 2.x
- **MongoDB Database Tools (`mongoimport`):** 100.9+
- **Python:** 3.10+ (standard library only — used for deterministic data generation)
- **Node.js:** 20+ and **npm** 10+ (used for `app/index.js`)

## Repository Structure

```text
.
├── README.md                 # Step-by-step database rebuild instructions
├── .env.example              # Environment variable template (never commit .env)
├── docs/
│   ├── a3/                   # ERD & CRD from Assignment 3
│   └── midterm/              # Midterm PDF report, slides, UML diagrams, final CRD
├── schema/
│   └── create_collections.js # Creates 5 collections with strict $jsonSchema validators & indexes
├── data/
│   ├── generate_data.py      # Deterministic synthetic dataset generator (755 docs total)
│   ├── import_insert_many.js # Loads branches, cars, customers via insertMany()
│   ├── branches.json         # 15 documents (Extended JSON)
│   ├── cars.json             # 60 documents (Extended JSON)
│   ├── customers.json        # 150 documents (Extended JSON)
│   ├── rentals.json          # 320 documents (Extended JSON, loaded with mongoimport)
│   ├── maintenance.json      # 210 documents (Extended JSON, loaded with mongoimport)
│   └── samples/              # Assignment 3 sample JSON documents
├── queries/
│   └── midterm/              # 10 CRUD queries + referential integrity & validator rejection tests
└── app/
    ├── package.json
    └── index.js              # Node.js official MongoDB driver script (1 read + 1 write)
```

## Rebuild the Database from Scratch

Set your connection string first (local MongoDB or Atlas):

```bash
export MONGODB_URI="mongodb://127.0.0.1:27017/car_rental"
export MONGODB_DB="car_rental"
```

### 1. Drop any existing database (optional clean start)

```bash
mongosh "$MONGODB_URI" --eval "db.getSiblingDB('car_rental').dropDatabase()"
```

### 2. Create collections with strict `$jsonSchema` validators and indexes

```bash
mongosh "$MONGODB_URI" schema/create_collections.js
```

### 3. Generate synthetic Extended JSON data (optional — already committed in `data/`)

```bash
python3 data/generate_data.py
```

### 4. Import data (using both `insertMany` and `mongoimport`)

Load `branches` (15), `cars` (60), and `customers` (150) using **`insertMany()`**:

```bash
mongosh "$MONGODB_URI" data/import_insert_many.js
```

Load `rentals` (320) and `maintenance` (210) using **`mongoimport`** (Extended JSON):

```bash
mongoimport --uri "$MONGODB_URI" --db "$MONGODB_DB" --collection rentals --file data/rentals.json --jsonArray
mongoimport --uri "$MONGODB_URI" --db "$MONGODB_DB" --collection maintenance --file data/maintenance.json --jsonArray
```

### 5. Verify referential integrity & strict schema validation

Check that all references resolve with zero orphaned documents:

```bash
mongosh "$MONGODB_URI" queries/midterm/check_references.js
```

Verify that an invalid document is rejected by `$jsonSchema`:

```bash
mongosh "$MONGODB_URI" queries/midterm/test_rejected_insert.js
```

### 6. Run the 10 Midterm CRUD queries

```bash
mongosh "$MONGODB_URI" queries/midterm/q01_search_available_cars.js
mongosh "$MONGODB_URI" queries/midterm/q02_create_rental_insert_one.js
mongosh "$MONGODB_URI" queries/midterm/q03_bulk_add_maintenance_insert_many.js
mongosh "$MONGODB_URI" queries/midterm/q04_view_car_details.js
mongosh "$MONGODB_URI" queries/midterm/q05_customer_rental_history.js
mongosh "$MONGODB_URI" queries/midterm/q06_filter_embedded_and_logical.js
mongosh "$MONGODB_URI" queries/midterm/q07_complete_rental_set_inc.js
mongosh "$MONGODB_URI" queries/midterm/q08_update_extended_ref_branch_rename.js
mongosh "$MONGODB_URI" queries/midterm/q09_monthly_report_lookup.js
mongosh "$MONGODB_URI" queries/midterm/q10_delete_cancelled_rentals.js
```

### 7. Run the Node.js driver application (`app/`)

```bash
cp .env.example .env
# Edit .env if using MongoDB Atlas
cd app
npm install
npm start
```
