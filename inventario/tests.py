from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework.test import APIClient
from .models import Herramienta, Categoria, Contratista, Prestamo


class InventoryTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="tester", password="Test-only-password-123!")
        self.client = APIClient()

    def login(self):
        response = self.client.post(reverse("token_obtain_pair"), {"username": "tester", "password": "Test-only-password-123!"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION="Bearer " + response.data["access"])

    def grant(self, *codes):
        self.user.user_permissions.add(*Permission.objects.filter(content_type__app_label="inventario", codename__in=codes))

    def test_auth_required(self):
        self.assertEqual(self.client.get(reverse("herramienta-list")).status_code, 401)

    def test_permission_required(self):
        self.login()
        self.assertEqual(self.client.get(reverse("herramienta-list")).status_code, 403)

    def test_crud(self):
        self.grant("view_herramienta", "add_herramienta", "change_herramienta", "delete_herramienta")
        self.login()
        cat = Categoria.objects.create(nombre="Electricas")
        url = reverse("herramienta-list")
        r = self.client.post(url, {"codigo":"HER-001","nombre":"Taladro","estado":"disponible","categoria":cat.pk}, format="json")
        self.assertEqual(r.status_code, 201, r.data)
        detail = reverse("herramienta-detail", args=[r.data["id"]])
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(self.client.patch(detail, {"nombre":"Taladro nuevo"}, format="json").status_code, 200)
        self.assertEqual(Herramienta.objects.get().nombre, "Taladro nuevo")
        self.assertEqual(self.client.delete(detail).status_code, 204)

    def test_loan_conflict(self):
        self.grant("add_prestamo")
        self.login()
        h = Herramienta.objects.create(codigo="H1", nombre="Taladro")
        c = Contratista.objects.create(nombre="Prueba", rut="TEST-1")
        payload = {"herramienta":h.pk,"contratista":c.pk,"fecha_entrega":"2026-11-28","fecha_limite":"2027-01-01"}
        url = reverse("prestamo-list")
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 201)
        self.assertEqual(self.client.post(url, payload, format="json").status_code, 400)
        self.assertEqual(Prestamo.objects.count(), 1)

    def test_hash(self):
        self.assertNotEqual(self.user.password, "Test-only-password-123!")
        self.assertTrue(self.user.check_password("Test-only-password-123!"))

    @override_settings(CORS_ALLOWED_ORIGINS=["http://localhost:5173"])
    def test_cors(self):
        response = self.client.get(reverse("health"), HTTP_ORIGIN="http://localhost:5173")
        self.assertEqual(response["Access-Control-Allow-Origin"], "http://localhost:5173")

    def test_health(self):
        self.assertEqual(self.client.get(reverse("health")).json(), {"status": "ok"})
