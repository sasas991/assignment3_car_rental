#!/usr/bin/env python3
"""
Deterministic synthetic data generator for Car Rental & Fleet (MongoDB Midterm).
Produces Extended JSON files in data/ ready for mongoimport and insertMany:
  - branches.json     (15 documents)
  - cars.json         (60 documents)
  - customers.json    (150 documents)
  - rentals.json      (320 documents, spread over ~9 months, skewed distribution)
  - maintenance.json  (210 documents, spread over ~10 months)

No real personal data is used. Every reference is guaranteed valid.
"""

import json
import os
import random
from datetime import datetime, timedelta, timezone

RNG = random.Random(42)
OUT_DIR = os.path.dirname(os.path.abspath(__file__))

# Reference anchor date so all dates stay consistent and reproducible
BASE_NOW = datetime(2026, 12, 30, 12, 0, 0, tzinfo=timezone.utc)


def oid(prefix_hex: str, seq: int) -> dict:
    """Build deterministic 24-hex-char Extended JSON ObjectId."""
    return {"$oid": f"6760a1b2c3d4e5f6{prefix_hex}{seq:06x}"}


def edate(dt: datetime) -> dict:
    """Build Extended JSON UTC ISO-8601 date."""
    return {"$date": dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}


BRANCH_SPECS = [
    ("AST-AIR", "Astana Airport", "Astana", "119 Kabanbay Batyr Ave", "010014", [71.4669, 51.0222], "+77172702999", "00:00-23:59", 45, 5),
    ("AST-CTR", "Astana Left Bank", "Astana", "18 Mangilik El Ave", "010000", [71.4304, 51.1282], "+77172551100", "08:00-22:00", 35, 4),
    ("AST-RWS", "Astana Nurly Zhol Station", "Astana", "1 Baitursynov St", "010010", [71.5318, 51.1066], "+77172551102", "07:00-23:00", 30, 3),
    ("ALM-AIR", "Almaty International Airport", "Almaty", "2 Mailin St", "050039", [77.0405, 43.3521], "+77272703333", "00:00-23:59", 55, 6),
    ("ALM-CTR", "Almaty Dostyk Plaza", "Almaty", "111 Dostyk Ave", "050051", [76.9562, 43.2335], "+77272550011", "08:00-22:00", 40, 5),
    ("ALM-ALF", "Almaty Al-Farabi Hub", "Almaty", "77 Al-Farabi Ave", "050040", [76.9286, 43.2183], "+77272550022", "08:00-21:00", 30, 3),
    ("SHY-AIR", "Shymkent Airport", "Shymkent", "1 Airport Rd", "160000", [69.4789, 42.3642], "+77252450101", "06:00-23:00", 30, 3),
    ("SHY-CTR", "Shymkent Tauke Khan", "Shymkent", "43 Tauke Khan Ave", "160012", [69.5967, 42.3155], "+77252450102", "08:00-21:00", 25, 2),
    ("KRG-CTR", "Karaganda Bukhar Zhyrau", "Karaganda", "55 Bukhar Zhyrau Ave", "100008", [73.0950, 49.8064], "+77212410201", "08:00-20:00", 25, 2),
    ("AKT-AIR", "Aktobe Airport", "Aktobe", "10 Aviagorodok St", "030005", [57.2067, 50.2458], "+77132220301", "07:00-22:00", 22, 2),
    ("ATY-AIR", "Atyrau Airport", "Atyrau", "5 Airport Ave", "060002", [51.8214, 47.1219], "+77122200401", "06:00-23:00", 28, 3),
    ("PAV-CTR", "Pavlodar Satpayev", "Pavlodar", "65 Satpayev St", "140000", [76.9458, 52.2873], "+77182320501", "08:00-20:00", 20, 1),
    ("UST-CTR", "Oskemen Independence Sq", "Oskemen", "12 Kazakhstan St", "070004", [82.6149, 49.9483], "+77232250601", "08:00-20:00", 20, 1),
    ("AKU-AIR", "Aktau Airport", "Aktau", "14 Airport Hwy", "130000", [51.0920, 43.8601], "+77292600701", "07:00-23:00", 24, 2),
    ("KST-CTR", "Kostanay Al-Farabi", "Kostanay", "90 Al-Farabi Ave", "110000", [63.6354, 53.2144], "+77142540801", "09:00-20:00", 18, 1),
]

CAR_CATALOG = [
    ("Toyota", "Camry", "sedan", 28000, "automatic", "petrol", 5, 2.5),
    ("Hyundai", "Sonata", "sedan", 26000, "automatic", "petrol", 5, 2.5),
    ("Kia", "K5", "sedan", 27000, "automatic", "petrol", 5, 2.5),
    ("Hyundai", "Accent", "economy", 16000, "automatic", "petrol", 5, 1.6),
    ("Chevrolet", "Cobalt", "economy", 14500, "manual", "petrol", 5, 1.5),
    ("Kia", "Rio", "economy", 17000, "automatic", "petrol", 5, 1.6),
    ("Toyota", "Corolla", "economy", 19500, "automatic", "hybrid", 5, 1.8),
    ("Toyota", "RAV4", "suv", 35000, "automatic", "hybrid", 5, 2.5),
    ("Hyundai", "Tucson", "suv", 32000, "automatic", "petrol", 5, 2.0),
    ("Kia", "Sportage", "suv", 33000, "automatic", "diesel", 5, 2.0),
    ("Lexus", "ES 250", "luxury", 52000, "automatic", "petrol", 5, 2.5),
    ("BMW", "530i", "luxury", 60000, "automatic", "petrol", 5, 2.0),
    ("Mercedes-Benz", "E 200", "luxury", 62000, "automatic", "petrol", 5, 2.0),
    ("Hyundai", "Staria", "van", 44000, "automatic", "diesel", 8, 2.2),
    ("Toyota", "Alphard", "van", 55000, "automatic", "hybrid", 7, 2.5),
]

COLORS = ["white", "silver", "black", "gray", "dark_blue", "pearl"]
PLATE_LETTERS = ["ABC", "BKA", "CDM", "EKN", "FMR", "HNP", "KST", "MNA", "RTA", "ZKA"]
REGION_CODES = {"Astana": "01", "Almaty": "02", "Shymkent": "17", "Karaganda": "09", "Aktobe": "04",
                "Atyrau": "06", "Pavlodar": "14", "Oskemen": "16", "Aktau": "12", "Kostanay": "10"}

FIRST_NAMES = [
    "Aidos", "Nurlan", "Daniyar", "Arman", "Timur", "Bekzat", "Yerlan", "Olzhas", "Samat", "Dias",
    "Askar", "Miras", "Sanzhar", "Alisher", "Rinat", "Aigerim", "Madina", "Dinara", "Aruzhan", "Amina",
    "Assel", "Dana", "Kamila", "Zarina", "Symbat", "Elena", "Maxim", "Dmitry", "Sergey", "Anna",
]
LAST_NAMES = [
    "Nurlanov", "Serikbay", "Akhmetov", "Kassymov", "Suleimenov", "Tolegenov", "Bekturov", "Ospanov",
    "Zhaksylykov", "Muratov", "Alimov", "Kenzhebayev", "Smagulov", "Rakhimov", "Baizhanov",
    "Kovalenko", "Petrov", "Sidorov", "Volkov", "Morozov", "Kim", "Pak", "Tsoy", "Iskakov", "Tulegenov",
]

MAINT_TYPES = [
    ("oil_change", "Synthetic 5W-30 oil and filter replacement", 35000, 55000, 35),
    ("tire_swap", "Seasonal tire change and wheel balancing", 25000, 42000, 22),
    ("inspection", "Scheduled multi-point safety inspection", 18000, 30000, 20),
    ("brake_pads", "Front/rear brake pad replacement and rotor check", 65000, 95000, 13),
    ("repair", "Suspension/electrical diagnostic and repair", 80000, 195000, 10),
]

WORKSHOPS = [
    "AutoCare Service Center",
    "Nomad Fleet Workshop",
    "Qazaq Auto Tech",
    "PrimeDrive Service Hub",
    "City Motors Maintenance",
]


def make_vin(idx: int) -> str:
    chars = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789"
    tail = "".join(RNG.choice(chars) for _ in range(9))
    return f"JTD{idx:05d}{tail}"[:17]


def generate():
    # 1. Branches (15)
    branches = []
    branch_weights = []
    for i, (code, name, city, street, postal, coords, phone, hours, cap, w) in enumerate(BRANCH_SPECS, start=1):
        created = datetime(2024, 3, 15, 8, 0, tzinfo=timezone.utc) + timedelta(days=i * 18)
        branches.append({
            "_id": oid("00", i),
            "code": code,
            "name": name,
            "city": city,
            "address": {"street": street, "postalCode": postal, "country": "Kazakhstan"},
            "location": {"type": "Point", "coordinates": coords},
            "phone": phone,
            "openingHours": hours,
            "capacity": cap,
            "isActive": True,
            "createdAt": edate(created),
        })
        branch_weights.append(w)

    # 2. Cars (60) — ensure car #1 matches Assignment 3 sample Toyota Camry at Astana Airport
    cars = []
    car_weights = []
    used_plates = set()
    for i in range(1, 61):
        if i == 1:
            br = branches[0]
            make, model, cat, rate, trans, fuel, seats, eng = CAR_CATALOG[0]
            year = 2023
            plate = "512 ABC 01"
            vin = "JTDBR32E830041289"
            color = "silver"
            mileage = 42350
        else:
            br = RNG.choices(branches, weights=branch_weights, k=1)[0]
            # Skew popular categories: economy & sedan appear more often than luxury/van
            cat_weights = [12, 10, 10, 12, 10, 9, 8, 7, 7, 6, 3, 2, 2, 2, 2]
            make, model, cat, rate, trans, fuel, seats, eng = RNG.choices(CAR_CATALOG, weights=cat_weights, k=1)[0]
            year = RNG.choices([2020, 2021, 2022, 2023, 2024, 2025], weights=[5, 10, 18, 28, 25, 14], k=1)[0]
            reg = REGION_CODES.get(br["city"], "01")
            while True:
                plate = f"{RNG.randint(100, 999)} {RNG.choice(PLATE_LETTERS)} {reg}"
                if plate not in used_plates:
                    break
            vin = make_vin(i)
            color = RNG.choice(COLORS)
            mileage = RNG.randint(8000, 92000)

        used_plates.add(plate)
        # Skewed popularity weight (power-law-like: some cars rented much more than others)
        popularity = RNG.choices([1, 2, 4, 8], weights=[35, 35, 20, 10], k=1)[0]
        car_weights.append(popularity)

        cars.append({
            "_id": oid("01", i),
            "vin": vin,
            "plateNumber": plate,
            "make": make,
            "model": model,
            "year": year,
            "category": cat,
            "dailyRate": rate,
            "currency": "KZT",
            "mileageKm": mileage,
            "status": "available",
            "currentBranchId": br["_id"],
            "branch": {
                "_id": br["_id"],
                "name": br["name"],
                "city": br["city"],
            },
            "specs": {
                "transmission": trans,
                "fuel": fuel,
                "seats": seats,
                "engineLiters": eng,
                "color": color,
            },
            "stats": {
                "totalRentals": 0,
                "maintenanceCount": 0,
                "maintenanceCostTotal": 0,
            },
            "recentMaintenance": [],
        })

    # 3. Customers (150) — customer #42 matches Assignment 3 sample Aidos Nurlanov
    customers = []
    cust_weights = []
    for i in range(1, 151):
        if i == 42:
            full_name = "Aidos Nurlanov"
            email = "aidos.nurlanov@example.kz"
            phone = "+77015551234"
            lic_num = "KZ8945123"
            tier = "gold"
            created = datetime(2025, 2, 11, 16, 40, tzinfo=timezone.utc)
            exp = datetime(2031, 5, 20, 0, 0, tzinfo=timezone.utc)
            weight = 8
        else:
            fn = RNG.choice(FIRST_NAMES)
            ln = RNG.choice(LAST_NAMES)
            full_name = f"{fn} {ln}"
            email = f"{fn.lower()}.{ln.lower()}.{i}@example.kz"
            prefix = RNG.choice(["701", "702", "705", "707", "747", "771", "775", "777"])
            phone = f"+7{prefix}{RNG.randint(1000000, 9999999)}"
            lic_num = f"KZ{RNG.randint(1000000, 9999999)}"
            tier = RNG.choices(["standard", "silver", "gold"], weights=[68, 22, 10], k=1)[0]
            created = BASE_NOW - timedelta(days=RNG.randint(30, 650), hours=RNG.randint(0, 23))
            exp = BASE_NOW + timedelta(days=RNG.randint(180, 2500))
            weight = 6 if tier == "gold" else (3 if tier == "silver" else 1)

        cust_weights.append(weight)
        customers.append({
            "_id": oid("02", i),
            "fullName": full_name,
            "email": email,
            "phone": phone,
            "driverLicense": {
                "number": lic_num,
                "category": RNG.choices(["B", "C", "A", "D"], weights=[88, 6, 4, 2], k=1)[0],
                "expiresAt": edate(exp),
            },
            "membershipTier": tier,
            "totalRentals": 0,
            "isVerified": RNG.random() < 0.94,
            "createdAt": edate(created),
        })

    # 4. Rentals (320) — spread over ~9 months, non-overlapping for active/reserved per car
    rentals = []
    # Track booked windows per carId for active/reserved rentals so there are zero double bookings
    booked_windows = {c["_id"]["$oid"]: [] for c in cars}
    cust_rental_counts = {u["_id"]["$oid"]: 0 for u in customers}
    car_rental_counts = {c["_id"]["$oid"]: 0 for c in cars}

    for i in range(1, 321):
        car = RNG.choices(cars, weights=car_weights, k=1)[0]
        cust = RNG.choices(customers, weights=cust_weights, k=1)[0]
        pickup_br_id = car["currentBranchId"]
        # 82% same-branch return, 18% one-way return
        if RNG.random() < 0.82:
            return_br_id = pickup_br_id
        else:
            return_br_id = RNG.choices(branches, weights=branch_weights, k=1)[0]["_id"]

        days = RNG.choices([1, 2, 3, 4, 5, 7, 10, 14], weights=[15, 22, 24, 14, 10, 8, 4, 3], k=1)[0]

        # Decide status distribution: 78% completed, 9% cancelled, 7% active, 6% reserved
        r = RNG.random()
        if r < 0.78:
            status = "completed"
            start_dt = BASE_NOW - timedelta(days=RNG.randint(days + 2, 270), hours=RNG.randint(8, 18))
            end_dt = start_dt + timedelta(days=days)
            pay_status = "paid"
        elif r < 0.87:
            status = "cancelled"
            start_dt = BASE_NOW - timedelta(days=RNG.randint(5, 260), hours=RNG.randint(8, 18))
            end_dt = start_dt + timedelta(days=days)
            pay_status = RNG.choice(["refunded", "pending"])
        elif r < 0.94:
            status = "active"
            start_dt = BASE_NOW - timedelta(days=RNG.randint(0, max(0, days - 1)), hours=RNG.randint(1, 10))
            end_dt = start_dt + timedelta(days=days)
            pay_status = "paid"
        else:
            status = "reserved"
            start_dt = BASE_NOW + timedelta(days=RNG.randint(2, 45), hours=RNG.randint(8, 16))
            end_dt = start_dt + timedelta(days=days)
            pay_status = RNG.choice(["pending", "paid"])

        # Enforce zero overlap for active/reserved on the same car
        cid_hex = car["_id"]["$oid"]
        if status in ("active", "reserved"):
            overlaps = any(not (end_dt <= w_start or start_dt >= w_end) for w_start, w_end in booked_windows[cid_hex])
            if overlaps:
                # Fall back to a past completed rental
                status = "completed"
                start_dt = BASE_NOW - timedelta(days=RNG.randint(days + 3, 260), hours=10)
                end_dt = start_dt + timedelta(days=days)
                pay_status = "paid"
            else:
                booked_windows[cid_hex].append((start_dt, end_dt))
                if status == "active":
                    car["status"] = "rented"

        created_dt = start_dt - timedelta(days=RNG.randint(1, 14))
        total_price = days * car["dailyRate"]

        doc = {
            "_id": oid("03", i),
            "status": status,
            "carId": car["_id"],
            "car": {
                "_id": car["_id"],
                "make": car["make"],
                "model": car["model"],
                "plateNumber": car["plateNumber"],
            },
            "customerId": cust["_id"],
            "customer": {
                "_id": cust["_id"],
                "fullName": cust["fullName"],
                "phone": cust["phone"],
            },
            "pickupBranchId": pickup_br_id,
            "returnBranchId": return_br_id,
            "startDate": edate(start_dt),
            "endDate": edate(end_dt),
            "days": days,
            "dailyRateAtBooking": car["dailyRate"],
            "totalPrice": total_price,
            "currency": "KZT",
            "paymentStatus": pay_status,
            "createdAt": edate(created_dt),
        }

        if status == "completed":
            end_km = max(1000, car["mileageKm"] - RNG.randint(100, 5000))
            start_km = max(0, end_km - days * RNG.randint(60, 180))
            doc["startMileageKm"] = start_km
            doc["endMileageKm"] = end_km
        elif status == "active":
            doc["startMileageKm"] = car["mileageKm"]

        rentals.append(doc)

        if status != "cancelled":
            car_rental_counts[cid_hex] += 1
            cust_rental_counts[cust["_id"]["$oid"]] += 1

    # 5. Maintenance (210) — spread over ~10 months, 100% valid carId & branchId
    maintenance = []
    maint_by_car = {c["_id"]["$oid"]: [] for c in cars}
    m_weights = [m[4] for m in MAINT_TYPES]

    for i in range(1, 211):
        car = RNG.choices(cars, weights=car_weights, k=1)[0]
        m_type, m_desc, c_min, c_max, _ = RNG.choices(MAINT_TYPES, weights=m_weights, k=1)[0]
        m_date = BASE_NOW - timedelta(days=RNG.randint(1, 300), hours=RNG.randint(8, 17))
        m_status = "completed" if m_date < BASE_NOW - timedelta(days=2) else RNG.choice(["scheduled", "in_progress", "completed"])
        cost = round(RNG.randint(c_min, c_max) / 1000) * 1000
        km = max(500, car["mileageKm"] - RNG.randint(200, 15000))
        city = car["branch"]["city"]

        m_doc = {
            "_id": oid("04", i),
            "carId": car["_id"],
            "branchId": car["currentBranchId"],
            "date": edate(m_date),
            "type": m_type,
            "status": m_status,
            "description": m_desc,
            "mileageKm": km,
            "cost": cost,
            "currency": "KZT",
            "performedBy": f"{RNG.choice(WORKSHOPS)} {city}",
        }
        if m_type in ("oil_change", "inspection"):
            m_doc["nextDueMileageKm"] = km + 10000

        maintenance.append(m_doc)
        maint_by_car[car["_id"]["$oid"]].append((m_date, m_doc))

        if m_status == "in_progress" and car["status"] == "available":
            car["status"] = "maintenance"

    # Sync computed counters & bounded recentMaintenance (Subset max 5)
    for c in cars:
        cid_hex = c["_id"]["$oid"]
        m_list = sorted(maint_by_car[cid_hex], key=lambda item: item[0], reverse=True)
        c["stats"]["totalRentals"] = car_rental_counts[cid_hex]
        c["stats"]["maintenanceCount"] = len(m_list)
        c["stats"]["maintenanceCostTotal"] = sum(doc["cost"] for _, doc in m_list)
        c["recentMaintenance"] = [
            {
                "_id": doc["_id"],
                "date": doc["date"],
                "type": doc["type"],
                "cost": doc["cost"],
                "mileageKm": doc["mileageKm"],
            }
            for _, doc in m_list[:5]
        ]

    for u in customers:
        u["totalRentals"] = cust_rental_counts[u["_id"]["$oid"]]

    # Write files
    datasets = {
        "branches.json": branches,
        "cars.json": cars,
        "customers.json": customers,
        "rentals.json": rentals,
        "maintenance.json": maintenance,
    }
    for fname, docs in datasets.items():
        path = os.path.join(OUT_DIR, fname)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(docs, f, indent=2, ensure_ascii=False)
        print(f"Wrote {path}: {len(docs)} documents")


if __name__ == "__main__":
    generate()
