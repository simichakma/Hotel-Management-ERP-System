from datetime import timezone
from io import BytesIO
import json
from django.http import HttpResponse, JsonResponse
from django.forms import model_to_dict
from django.shortcuts import get_object_or_404, redirect, render
from django.core.paginator import Paginator
from django.db import connection
from django.db import transaction
from django.db.models import F, Q
from django.db.models import Count, Case, When, IntegerField, Q
from datetime import datetime
from django.utils import timezone
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle
from reportlab.lib import colors
from django.template.loader import get_template
from reportlab.platypus import Table
from django.utils.dateparse import parse_date
from reportlab.platypus import Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet


def dictfetchall(cursor):
    """Return all rows from a cursor as a list of dicts."""
    columns = [col[0] for col in cursor.description]
    return [
        dict(zip(columns, row))
        for row in cursor.fetchall()
    ]

from django.db import connection, transaction
from django.http import JsonResponse

def generate_tran_id(request):
    tran_main_head_id = request.GET.get('tran_main_head_id')

    if not tran_main_head_id:
        return JsonResponse({'error': 'tran_main_head_id is required'}, status=400)

    with transaction.atomic():
        with connection.cursor() as cursor:
            # 1. Get the 3-letter prefix (e.g. "HTL")
            cursor.execute(
                """
                SELECT tran_init
                FROM transaction__main__heads
                WHERE id = %s
                """,
                [tran_main_head_id],
            )
            row = cursor.fetchone()
            if not row:
                return JsonResponse({'error': 'Invalid tran_main_head_id'}, status=404)

            tran_init = row[0]  # e.g. "HTL"

            # 2. Count existing transactions of this type
            cursor.execute(
                """
                SELECT COUNT(tran_id)
                FROM transaction__mains
                WHERE tran_type = %s
                """,
                [tran_main_head_id],
            )
            count = cursor.fetchone()[0]

    # 3. Next number = count + 1, zero-padded to 4 digits
    next_tran_id = f"{tran_init}{count + 1:09d}"   # HTL0001, HTL0002, ...
    
    return JsonResponse({
        'next_tran_id': next_tran_id
    })

