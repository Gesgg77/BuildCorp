from rest_framework import serializers
from .models import Herramienta


class HerramientaSerializers(serializers.ModelSerializer):
    class Meta:
        model = Herramienta
        fields = ("codigo", "nombre", "estado")
        read_only_fields = fields
