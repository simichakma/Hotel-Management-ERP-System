# Hotel Management — ERP System 🏨 

A **Hotel / Guest House management module** built with **Python & Django**, part of a multi-module ERP system (Diagnosis, Hotel, HR & Payroll, Pharmacy, Bank Bima).

It covers **bed setup → guest check-in → room/service billing → advance & due collection → bed transfer → invoice and reports**.

---

## ✨ Features

### 🛏️ Room / Bed Setup
- Bed category setup (e.g. Single, Double, Deluxe)
- Bed info setup with occupancy status (vacant / occupied)

### 👤 Guest & Check-in
- New guest registration during billing (auto Guest ID, e.g. `GUEST000000034`)
- Existing guest search
- Check-in / check-out details
- Guest transaction history (all bills of a guest)

### 🧾 Hotel Billing
- Add room charge and services (food, laundry, other services) to a bill
- Discount, advance and due calculation
- Edit an existing bill
- **Invoice print** with **barcode** (invoice no. + guest ID)
- Payment list with filters: date range, status, guest, SR, transaction-by
- Payment list **PDF report**

### 💰 Due Collection
- Collect due against a single invoice
- **FIFO payment** — one payment is applied to the guest's oldest bills first
- Payment preview

### 🔁 Bed Transfer
- Move a guest from one bed to another
- Vacant bed combo by category, live bed status

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.12, Django 4.2 |
| Database | MySQL / MariaDB (raw SQL with `connection.cursor()`) |
| Frontend | HTML, Bootstrap 5, jQuery, AJAX |
| PDF / Barcode | ReportLab (Code128 barcode) |

---

## 📂 Main Apps for this Module

| App | Purpose |
|---|---|
| `hotel` | Hotel billing, payment list, guest history, due collection, invoice |
| `bed_category` | Bed / room categories |
| `bed_info` | Beds and occupancy |
| `check_in_details` | Guest check-in / check-out |
| `bed_transfers` | Move a guest to another bed |
| `transaction_*`, `combo_load`, `page_init` | Shared transaction setup used by all modules |

### Main Database Tables
`hotel__guests__info`, `hotel__bed__categories`, `hotel__bed__info`, `hotel__check__in__details`, `hotel__bed__transfers`, `user__infos`, `transaction__mains`, `transaction__details`

Hotel transactions use `tran_type = 8` and transaction IDs like `HTL000000001`.

---

## 🔗 Main URLs

| Page | URL |
|---|---|
| Hotel payment list | `/hotel/payment/` |
| Add hotel bill | `/hotel/payment/add-payment/` |
| Due collection (party payment) | `/hotel/party-payment/` |
| Bed categories | `/bed_category/` |
| Bed info | `/bed_info/` |
| Check-in details | `/check_in_details/` |
| Bed transfer | `/bed-transfer/` |

---

## ⚙️ Installation

### 1. Clone the project
```bash
git clone https://github.com/Tajuddin20424/<repository-name>.git
cd <repository-name>
```

### 2. Create a virtual environment
```bash
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux / macOS
```

### 3. Install packages
```bash
pip install -r requirements.txt
```

### 4. Database
1. Start **MySQL** (XAMPP / MariaDB).
2. Create a database named `team_solutions_merged_new10`.
3. Import the SQL file into it (phpMyAdmin → Import).
4. Check the connection in `erp_core/settings.py` (`NAME`, `USER`, `PASSWORD`, `HOST`).

### 5. Run
```bash
python manage.py runserver
```
Open **http://127.0.0.1:8000/hotel/payment/**

---

## 🔄 Workflow

```
Bed Category ─► Bed Info
                   │
Guest (new / existing) ─► Check-in ─► Hotel Bill (room + services)
                                          │
                              Advance / Discount ─► Save
                                          │
                               Invoice print (barcode)
                                          │
              Bed Transfer ◄──── Guest stay ────► Due Collection (single / FIFO)
                                          │
                                   Reports & History
