from django.urls import path

from . import views

urlpatterns = [
    path('', views.settlement_bill_page, name='settlement_bill_page'),
    # path('guests/', views.load_settlement_guests, name='load_settlement_guests'),
    # path('history/', views.load_settlement_history, name='load_settlement_history'),
    # path('bills/', views.load_settlement_bills, name='load_settlement_bills'),
    # path('preview/', views.load_settlement_preview, name='load_settlement_preview'),
    # path('new-id/', views.load_settlement_new_id, name='load_settlement_new_id'),
    # path('save/', views.save_settlement, name='save_settlement'),
]