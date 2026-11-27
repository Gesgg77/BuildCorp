from django.urls import path
from .views import HerramientaListView, HealthView

urlpatterns = [
    path("herramientas/", HerramientaListView.as_view(), name="herramienta-list"),
    path("health/", HealthView.as_view(), name="health"),
]
