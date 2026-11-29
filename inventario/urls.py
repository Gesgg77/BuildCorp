from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import CategoriaViewSet, HerramientaViewSet, ContratistaViewSet, PrestamoViewSet, HealthView

router = DefaultRouter()
router.register("categorias", CategoriaViewSet, basename="categoria")
router.register("herramientas", HerramientaViewSet, basename="herramienta")
router.register("contratistas", ContratistaViewSet, basename="contratista")
router.register("prestamos", PrestamoViewSet, basename="prestamo")

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("", include(router.urls)),
]
