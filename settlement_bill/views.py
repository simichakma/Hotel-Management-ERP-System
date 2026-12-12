import json

from django.db import connection, transaction
from django.http import JsonResponse
from django.shortcuts import render
from django.utils import timezone

from diagnosis.tran_views import build_invoice_barcode_svg


HOTEL_TRAN_TYPE = 8     # hotel bills
SETTLE_PREFIX = "STL"   # settlement id: STL000000001


# =========================================================
# PAGE
# =========================================================
def settlement_bill_page(request):
    return render(request, "settlement_bill/settlement_bill.html")


# # =========================================================
# # GUEST LIST (search box)
# # =========================================================
# def load_settlement_guests(request):
#     search = request.GET.get("search", "").strip()

#     cursor = connection.cursor()

#     sql = """
#         SELECT id, user_id, user_name, gender, user_phone, address, user_email
#         FROM user__infos
#         WHERE user_id LIKE 'GUEST%%'
#     """
#     params = []

#     if search:
#         sql += " AND (user_name LIKE %s OR user_phone LIKE %s OR user_id LIKE %s)"
#         params += ["%" + search + "%", "%" + search + "%", "%" + search + "%"]

#     sql += " ORDER BY id DESC LIMIT 50"

#     cursor.execute(sql, params)
#     rows = cursor.fetchall()

#     data = [
#         {
#             "id": row[0],
#             "user_id": row[1],
#             "user_name": row[2],
#             "gender": row[3],
#             "user_phone": row[4],
#             "address": row[5],
#             "user_email": row[6],
#         }
#         for row in rows
#     ]

#     return JsonResponse({"data": data})


# # =========================================================
# # GUEST HISTORY (details of selected guest)
# # =========================================================
# def load_settlement_history(request):
#     guest_id = request.GET.get("guest_id", "")     # GUEST000000034
#     user_row = request.GET.get("user_row", "")     # 157

#     cursor = connection.cursor()

#     sql = """
#         SELECT
#             m.id,
#             d.tran_id,
#             DATE_FORMAT(d.tran_date, '%%Y-%%m-%%d'),
#             d.tran_type_with,
#             tw.tran_with_name,
#             d.tran_user,
#             u.user_name,
#             d.tran_head_id,
#             h.tran_head_name,
#             d.quantity_actual,
#             d.quantity_issue,
#             d.quantity_return,
#             d.cp,
#             d.mrp,
#             d.tot_amount,
#             ROUND(d.tot_amount / NULLIF(m.bill_amount, 0) * m.discount, 2),
#             ROUND(d.tot_amount / NULLIF(m.bill_amount, 0) * (m.receive + m.payment), 2),
#             ROUND(d.tot_amount / NULLIF(m.bill_amount, 0) * m.due_disc, 2),
#             ROUND(d.tot_amount / NULLIF(m.bill_amount, 0) * m.due_col, 2),
#             ROUND(d.tot_amount / NULLIF(m.bill_amount, 0) * m.due, 2)
#         FROM transaction__details d
#         LEFT JOIN transaction__mains m ON m.tran_id = d.tran_id
#         LEFT JOIN transaction__heads h ON h.id = d.tran_head_id
#         LEFT JOIN transaction__withs tw ON tw.id = d.tran_type_with
#         LEFT JOIN user__infos u ON u.user_id = d.tran_user OR CAST(u.id AS CHAR) = d.tran_user
#         WHERE d.tran_type = %s
#         AND d.tran_id NOT LIKE 'STL%%'
#         AND d.tran_user IN (%s, %s)
#         ORDER BY d.tran_date ASC, d.id ASC
#     """
#     params = [HOTEL_TRAN_TYPE, guest_id, user_row]

#     cursor.execute(sql, params)
#     rows = cursor.fetchall()

#     data = [
#         {
#             "main_id": row[0],
#             "tran_id": row[1],
#             "tran_date": row[2],
#             "tran_with_id": row[3],
#             "tran_with_name": row[4],
#             "tran_user": row[5],
#             "user_name": row[6],
#             "tran_head_id": row[7],
#             "tran_head_name": row[8],
#             "qty_received": row[9] or 0,
#             "qty_issued": row[10] or 0,
#             "qty_return": row[11] or 0,
#             "cp": row[12] or 0,
#             "mrp": row[13] or 0,
#             "total": row[14] or 0,
#             "discount": row[15] or 0,
#             "advance": row[16] or 0,
#             "due_disc": row[17] or 0,
#             "due_col": row[18] or 0,
#             "due": row[19] or 0,
#         }
#         for row in rows
#     ]

#     return JsonResponse({"data": data})


# # =========================================================
# # BILL LIST + TOTAL DUE
# # =========================================================
# def load_settlement_bills(request):
#     guest_id = request.GET.get("guest_id", "")
#     user_row = request.GET.get("user_row", "")
#     status = request.GET.get("status", "")
#     start_date = request.GET.get("start_date", "")
#     end_date = request.GET.get("end_date", "")
#     search = request.GET.get("search", "").strip()
#     limit = int(request.GET.get("limit") or 50)

#     cursor = connection.cursor()

#     # same filter for list and total due
#     where = " WHERE m.tran_type = %s AND m.tran_id NOT LIKE 'STL%%'"
#     params = [HOTEL_TRAN_TYPE]

#     if guest_id:
#         where += " AND m.tran_user IN (%s, %s)"
#         params += [guest_id, user_row]

#     if status:
#         where += " AND m.status = %s"
#         params.append(status)

#     if start_date:
#         where += " AND DATE(m.tran_date) >= %s"
#         params.append(start_date)

#     if end_date:
#         where += " AND DATE(m.tran_date) <= %s"
#         params.append(end_date)

#     if search:
#         where += " AND (m.tran_id LIKE %s OR u.user_name LIKE %s OR u.user_phone LIKE %s)"
#         params += ["%" + search + "%", "%" + search + "%", "%" + search + "%"]

#     join = """
#         LEFT JOIN transaction__withs tw ON tw.id = m.tran_type_with
#         LEFT JOIN user__infos u ON u.user_id = m.tran_user OR CAST(u.id AS CHAR) = m.tran_user
#         LEFT JOIN item__sr_agents sr
#             ON sr.custom_sr_id COLLATE utf8mb4_unicode_ci = m.sr_id COLLATE utf8mb4_unicode_ci
#     """

#     # ---------- list ----------
#     sql = """
#         SELECT
#             m.id,
#             m.tran_id,
#             m.invoice_ref,
#             DATE_FORMAT(m.tran_date, '%%Y-%%m-%%d'),
#             tw.tran_with_name,
#             u.user_id,
#             u.user_name,
#             sr.name,
#             m.tran_by,
#             m.bill_amount,
#             m.discount,
#             m.net_amount,
#             m.receive + m.payment,
#             m.due_col,
#             m.due_disc,
#             m.due
#         FROM transaction__mains m
#     """ + join + where + " ORDER BY m.tran_date ASC, m.id ASC LIMIT %s"

#     cursor.execute(sql, params + [limit])
#     rows = cursor.fetchall()

#     data = [
#         {
#             "id": row[0],
#             "tran_id": row[1],
#             "invoice_ref": row[2],
#             "tran_date": row[3],
#             "tran_with_name": row[4],
#             "guest": str(row[5] or "") + " - " + str(row[6] or ""),
#             "sr_name": row[7],
#             "tran_by": row[8],
#             "bill_amount": row[9] or 0,
#             "discount": row[10] or 0,
#             "net_amount": row[11] or 0,
#             "advance": row[12] or 0,
#             "due_col": row[13] or 0,
#             "due_disc": row[14] or 0,
#             "due": row[15] or 0,
#         }
#         for row in rows
#     ]

#     # ---------- total due ----------
#     sql = "SELECT SUM(m.due) FROM transaction__mains m " + join + where

#     cursor.execute(sql, params)
#     total_due = cursor.fetchone()[0] or 0

#     return JsonResponse({"data": data, "total_due": total_due})


# # =========================================================
# # PREVIEW  ->  ?id=12
# # =========================================================
# def load_settlement_preview(request):
#     main_id = request.GET.get("id")

#     cursor = connection.cursor()

#     sql = """
#         SELECT
#             m.tran_id,
#             COALESCE(m.invoice_ref, m.tran_id),
#             DATE_FORMAT(m.tran_date, '%%Y-%%m-%%d'),
#             u.user_id,
#             u.user_name,
#             u.user_phone,
#             u.address,
#             sr.custom_sr_id,
#             sr.name,
#             m.bill_amount,
#             m.discount,
#             m.net_amount,
#             m.receive + m.payment,
#             m.due_col,
#             m.due_disc,
#             m.due
#         FROM transaction__mains m
#         LEFT JOIN user__infos u ON u.user_id = m.tran_user OR CAST(u.id AS CHAR) = m.tran_user
#         LEFT JOIN item__sr_agents sr
#             ON sr.custom_sr_id COLLATE utf8mb4_unicode_ci = m.sr_id COLLATE utf8mb4_unicode_ci
#         WHERE m.id = %s
#     """
#     params = [main_id]

#     cursor.execute(sql, params)
#     row = cursor.fetchone()

#     main = {
#         "tran_id": row[0],
#         "invoice_ref": row[1],
#         "tran_date": row[2],
#         "guest_id": row[3] or "",
#         "guest_name": row[4] or "",
#         "guest_display": str(row[3] or "") + " - " + str(row[4] or ""),
#         "guest_phone": row[5] or "",
#         "guest_address": row[6] or "",
#         "sr_name": str(row[7] or "") + " - " + str(row[8] or "") if row[7] else "",
#         "bill_amount": row[9] or 0,
#         "discount": row[10] or 0,
#         "net_amount": row[11] or 0,
#         "advance": row[12] or 0,
#         "due_col": row[13] or 0,
#         "due_disc": row[14] or 0,
#         "due": row[15] or 0,
#     }

#     sql = """
#         SELECT d.tran_head_id, h.tran_head_name, d.quantity, d.mrp, d.tot_amount, d.invoice_ref
#         FROM transaction__details d
#         LEFT JOIN transaction__heads h ON h.id = d.tran_head_id
#         WHERE d.tran_id = %s
#         ORDER BY d.id ASC
#     """
#     params = [main["tran_id"]]

#     cursor.execute(sql, params)
#     rows = cursor.fetchall()

#     details = [
#         {
#             "product_id": row[0] or "",
#             # STL line has no head name -> show which bill was paid
#             "product_name": row[1] or "Due collection for " + str(row[5]),
#             "quantity": row[2] or 0,
#             "mrp": row[3] or 0,
#             "total": row[4] or 0,
#         }
#         for row in rows
#     ]

#     return JsonResponse({
#         "main": main,
#         "details": details,
#         "invoice_barcode": build_invoice_barcode_svg(main["invoice_ref"]),
#         "guest_barcode": build_invoice_barcode_svg(main["guest_id"]),
#     })


# # =========================================================
# # NEW SETTLEMENT ID  ->  STL000000001
# # =========================================================
# def generate_settlement_id():
#     cursor = connection.cursor()

#     sql = """
#         SELECT MAX(CAST(REPLACE(tran_id, 'STL', '') AS UNSIGNED))
#         FROM transaction__mains
#         WHERE tran_id LIKE 'STL%%'
#     """
#     params = []

#     cursor.execute(sql, params)
#     last_number = cursor.fetchone()[0] or 0

#     return SETTLE_PREFIX + str(int(last_number) + 1).zfill(9)


# def load_settlement_new_id(request):
#     return JsonResponse({"tran_id": generate_settlement_id()})


# # =========================================================
# # SAVE SETTLEMENT (FIFO: oldest bill gets paid first)
# # =========================================================
# @transaction.atomic
# def save_settlement(request):
#     data = json.loads(request.body)

#     guest_id = data.get("guest_id", "")
#     user_row = str(data.get("user_row", ""))
#     guest_name = data.get("guest_name", "")
#     tran_method = data.get("tran_method") or "Cash"
#     amount = float(data.get("amount") or 0)

#     if request.user.is_authenticated:
#         tran_by = request.user.username
#     else:
#         tran_by = ""

#     if not guest_id:
#         return JsonResponse({"success": False, "message": "Please select a guest"})

#     if amount <= 0:
#         return JsonResponse({"success": False, "message": "Payment must be greater than 0"})

#     cursor = connection.cursor()

#     # ---------- 1. guest due bills, oldest first ----------
#     sql = """
#         SELECT id, tran_id, due, tran_type_with
#         FROM transaction__mains
#         WHERE tran_type = %s
#         AND tran_id NOT LIKE 'STL%%'
#         AND tran_user IN (%s, %s)
#         AND due > 0
#         ORDER BY tran_date ASC, id ASC
#     """
#     params = [HOTEL_TRAN_TYPE, guest_id, user_row]

#     cursor.execute(sql, params)
#     bills = cursor.fetchall()

#     total_due = 0
#     for bill in bills:
#         total_due += float(bill[2])

#     if amount > total_due:
#         return JsonResponse({"success": False, "message": "Payment cannot be greater than total due " + str(total_due)})

#     # ---------- 2. new settlement main ----------
#     tran_id = generate_settlement_id()
#     tran_date = timezone.localtime()
#     tran_type_with = bills[0][3]

#     sql = """
#         INSERT INTO transaction__mains
#         (tran_id, tran_type, tran_method, invoice_ref, tran_type_with, tran_user, tran_by, user_name,
#          tran_date, status, bill_amount, discount, net_amount, receive, payment, due_col, due_disc, due)
#         VALUES
#         (%s, %s, %s, %s, %s, %s, %s, %s,
#          %s, 1, 0, 0, 0, 0, 0, %s, 0, 0)
#     """
#     params = [tran_id, HOTEL_TRAN_TYPE, tran_method, tran_id, tran_type_with, guest_id, tran_by, guest_name,
#               tran_date, amount]
#     cursor.execute(sql, params)

#     # ---------- 3. FIFO: pay each bill ----------
#     remaining = amount
#     paid_list = []

#     for bill in bills:
#         if remaining <= 0:
#             break

#         bill_due = float(bill[2])

#         if remaining >= bill_due:
#             pay = bill_due
#         else:
#             pay = remaining

#         # bill: due_col up, due down
#         sql = """
#             UPDATE transaction__mains
#             SET due_col = due_col + %s, due = due - %s, updated_at = NOW()
#             WHERE id = %s
#         """
#         params = [pay, pay, bill[0]]
#         cursor.execute(sql, params)

#         # settlement detail: which bill got how much
#         sql = """
#             INSERT INTO transaction__details
#             (tran_id, tran_type, tran_method, invoice_ref, tran_type_with, tran_user, tran_by,
#              amount, tot_amount, tran_date, status)
#             VALUES
#             (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 1)
#         """
#         params = [tran_id, HOTEL_TRAN_TYPE, tran_method, bill[1], tran_type_with, guest_id, tran_by,
#                   pay, pay, tran_date]
#         cursor.execute(sql, params)

#         paid_list.append({"tran_id": bill[1], "paid": pay})
#         remaining = remaining - pay

#     return JsonResponse({"success": True, "tran_id": tran_id, "paid_list": paid_list})