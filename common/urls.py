

from django.urls import path
from general_transaction import views
from . import views

urlpatterns = [

    path('generate-tran-id/', views.generate_tran_id, name='generate_tran_id'),
    # path('combo_load/transaction-method-combo/', views.transaction_method_combo, name='transaction_method_combo'),


]
