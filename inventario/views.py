from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Herramienta
from .serializers import HerramientaSerializers


class HerramientaListView(APIView):
    # Public read-only catalogue; contractors and loans remain in authenticated admin.
    permission_classes = [AllowAny]

    def get(self, request):
        herramientas = Herramienta.objects.order_by("codigo")
        serializer = HerramientaSerializers(herramientas, many=True)
        return Response(serializer.data)


class HealthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"status": "ok"})
