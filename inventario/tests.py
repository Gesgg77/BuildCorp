from django.test import TestCase, override_settings
from django.urls import reverse
from .models import Herramienta


class CatalogoTests(TestCase):
    def test_listado(self):
        Herramienta.objects.create(codigo="HER-001", nombre="Taladro", estado="disponible")
        response = self.client.get(reverse("herramienta-list"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [{"codigo": "HER-001", "nombre": "Taladro", "estado": "disponible"}])

    def test_catalogo_vacio(self):
        self.assertEqual(self.client.get(reverse("herramienta-list")).json(), [])

    def test_catalogo_no_admite_post(self):
        self.assertEqual(self.client.post(reverse("herramienta-list"), {}).status_code, 405)

    @override_settings(CORS_ALLOWED_ORIGINS=["http://localhost:5173"])
    def test_cors(self):
        response = self.client.get(reverse("herramienta-list"), HTTP_ORIGIN="http://localhost:5173")
        self.assertEqual(response["Access-Control-Allow-Origin"], "http://localhost:5173")

    def test_health(self):
        self.assertEqual(self.client.get(reverse("health")).json(), {"status": "ok"})
