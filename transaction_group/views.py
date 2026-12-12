from django.shortcuts import render
from django.db import connection

# Create your views here.
from django.utils import timezone
from django.http import JsonResponse
from .models import TransactionGroupes, TransactionMainHeads, CompanyDetails

def transaction_groupe_page(request):
    groupes = TransactionGroupes.objects.filter(status=1).order_by('id')
    heads = TransactionMainHeads.objects.filter(status=1)
    companies = CompanyDetails.objects.filter(status=1)
    methods = TransactionGroupes.objects.values_list('tran_method', flat=True).distinct()
    return render(request, 'transaction_groupes/transaction_groups.html', {
        'groupes': groupes,
        'heads': heads,
        'companies': companies,
        "methods": methods
    })


def transaction_groupe_store(request):
    tran_id_prefix = request.POST.get('tran_id_prefix') or request.POST['tran_groupe_name'].replace(" ", "")
    tran_id_prefix = tran_id_prefix.upper()[:3]


    TransactionGroupes.objects.create(
        tran_groupe_name=request.POST['tran_groupe_name'],
        tran_groupe_type_id=request.POST['tran_groupe_type'],
        tran_method=request.POST['tran_method'],
        company_id=request.POST.get('company'),
        tran_id_prefix= request.POST['tran_id_prefix'],
        status=1,
        added_at=timezone.now()
    )
    return JsonResponse({'success': True})


def transaction_groupe_fetch(request):
    g = TransactionGroupes.objects.get(id=request.GET['id'])
    return JsonResponse({
        'id': g.id,
        'tran_groupe_name': g.tran_groupe_name,
        'tran_groupe_type': g.tran_groupe_type_id,
        'tran_method': g.tran_method,
        'company': g.company_id,
        'tran_id_prefix': g.tran_id_prefix or ''
    })


def transaction_groupe_update(request):
    g = TransactionGroupes.objects.get(id=request.POST['id'])
    g.tran_groupe_name = request.POST['tran_groupe_name']
    g.tran_groupe_type_id = request.POST['tran_groupe_type']
    g.tran_method = request.POST['tran_method']
    g.company_id = request.POST.get('company')
    

    if request.POST.get('tran_id_prefix'):
       g.tran_id_prefix = request.POST.get('tran_id_prefix').upper()[:3]

    g.updated_at = timezone.now()
    g.save()

    return JsonResponse({'success': True})


def transaction_groupe_delete(request):
    TransactionGroupes.objects.filter(id=request.POST['id']).update(status=0)
    return JsonResponse({'success': True})

def get_transaction_groups_combo(request):
    main_head_id = request.GET.get('main_head_id')
    method = request.GET.get('method')
    cursor = connection.cursor()

    sql = """
        SELECT
        s.id AS id,
        s.tran_groupe_name
        FROM transaction__groupes s
        WHERE s.tran_groupe_type = %s AND s.tran_method = %s
        ORDER BY s.tran_groupe_name;
    """
    params = [main_head_id, method]

    cursor.execute(sql, params)
    # data = dictfetchall(cursor)

    data  = [
        {
            "id": row[0],
            "name": row[1]
        }
        for row in cursor.fetchall()
    ]    
    # print("DEBUG",data)

    return JsonResponse({
        "transaction_groups_combo": data
    })

def get_transaction_method_combo(request):
    main_head_id = request.GET.get('main_head_id')
    cursor = connection.cursor()

    sql = """
        SELECT distinct tran_method
        FROM transaction__groupes
        WHERE tran_groupe_type = %s;

    """
    params = [main_head_id]

    cursor.execute(sql, params)
    # data = dictfetchall(cursor)

    data  = [
        {
            "method": row[0]
        }
        for row in cursor.fetchall()
    ]    
    # print("DEBUG",data)

    return JsonResponse({
        "transaction_method_combo": data
    })


def generate_tran_id(request):
    tran_main_head_id = request.GET.get('tran_main_head_id')
    tran_group_id = request.GET.get('tran_group_id')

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

            # group selected and has prefix -> use group prefix (e.g. "BAZ")
            if tran_group_id:
                cursor.execute(
                    """
                    SELECT tran_id_prefix
                    FROM transaction__groupes
                    WHERE id = %s
                    """,
                    [tran_group_id],
                )
                group_row = cursor.fetchone()
                if group_row and group_row[0]:
                    tran_init = group_row[0]

            # 2. Count existing transactions with this prefix
            cursor.execute(
                """
                SELECT COUNT(tran_id)
                FROM transaction__mains
                WHERE tran_id LIKE %s
                """,
                [tran_init + "%"],
            )
            count = cursor.fetchone()[0]

    # 3. Next number = count + 1
    next_tran_id = f"{tran_init}{count + 1:09d}"   # HTL000000001 / BAZ000000001

    return JsonResponse({
        'next_tran_id': next_tran_id
    })