from django.db.models.deletion import ProtectedError
from rest_framework import viewsets, status
from rest_framework.permissions import AllowAny, DjangoModelPermissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Categoria, Herramienta, Contratista, Prestamo
from .serializers import CategoriaSerializer, HerramientaSerializer, ContratistaSerializer, PrestamoSerializer


class InventoryPermissions(DjangoModelPermissions):
    perms_map = {**DjangoModelPermissions.perms_map, "GET": ["%(app_label)s.view_%(model_name)s"], "HEAD": ["%(app_label)s.view_%(model_name)s"]}


class InventoryViewSet(viewsets.ModelViewSet):
    permission_classes = [InventoryPermissions]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response({"detail": "No se puede eliminar: existen registros relacionados."}, status=status.HTTP_409_CONFLICT)


class CategoriaViewSet(InventoryViewSet):
    queryset = Categoria.objects.order_by("id")
    serializer_class = CategoriaSerializer


class HerramientaViewSet(InventoryViewSet):
    queryset = Herramienta.objects.order_by("codigo")
    serializer_class = HerramientaSerializer


class ContratistaViewSet(InventoryViewSet):
    queryset = Contratista.objects.order_by("id")
    serializer_class = ContratistaSerializer


class PrestamoViewSet(InventoryViewSet):
    queryset = Prestamo.objects.order_by("id")
    serializer_class = PrestamoSerializer


class HealthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"status": "ok"})
