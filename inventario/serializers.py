from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import serializers
from .models import Categoria, Herramienta, Contratista, Prestamo


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ("id", "nombre", "descripcion")


class HerramientaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Herramienta
        fields = ("id", "codigo", "nombre", "estado", "categoria")


class ContratistaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contratista
        fields = ("id", "nombre", "rut")


class PrestamoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prestamo
        fields = ("id", "herramienta", "contratista", "fecha_entrega", "fecha_limite", "fecha_devolucion")

    def validate(self, attrs):
        previous = self.instance
        values = {field: attrs.get(field, getattr(previous, field, None)) for field in self.Meta.fields if field != "id"}
        candidate = Prestamo(**values)
        if previous is not None:
            candidate.pk = previous.pk
        if candidate.fecha_limite and candidate.fecha_entrega and candidate.fecha_limite < candidate.fecha_entrega:
            raise serializers.ValidationError({"fecha_limite": "Debe ser igual o posterior a la entrega."})
        if candidate.fecha_devolucion and candidate.fecha_entrega and candidate.fecha_devolucion < candidate.fecha_entrega:
            raise serializers.ValidationError({"fecha_devolucion": "Debe ser igual o posterior a la entrega."})
        self.check_business_rules(candidate)
        return attrs

    @staticmethod
    def check_business_rules(candidate):
        try:
            candidate.clean()
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.message_dict if hasattr(exc, "message_dict") else exc.messages)

    @transaction.atomic
    def create(self, validated_data):
        Herramienta.objects.select_for_update().get(pk=validated_data["herramienta"].pk)
        Contratista.objects.select_for_update().get(pk=validated_data["contratista"].pk)
        self.check_business_rules(Prestamo(**validated_data))
        return super().create(validated_data)

    @transaction.atomic
    def update(self, instance, validated_data):
        instance = Prestamo.objects.select_for_update().get(pk=instance.pk)
        herramienta = validated_data.get("herramienta", instance.herramienta)
        contratista = validated_data.get("contratista", instance.contratista)
        list(Herramienta.objects.select_for_update().filter(pk__in=[instance.herramienta_id, herramienta.pk]).order_by("pk"))
        list(Contratista.objects.select_for_update().filter(pk__in=[instance.contratista_id, contratista.pk]).order_by("pk"))
        for field, value in validated_data.items():
            setattr(instance, field, value)
        self.check_business_rules(instance)
        return super().update(instance, validated_data)
