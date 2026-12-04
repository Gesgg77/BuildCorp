# BuildCorp | Gestión de herramientas y préstamos

Proyecto académico de desarrollo backend para controlar la entrega, devolución y disponibilidad de herramientas utilizadas por contratistas.

**Estado:** prototipo académico en desarrollo. La rama principal contiene el backend Django y su administración; la API pública, el frontend y el despliegue todavía no están incluidos en esta versión del repositorio.

## Problema que resuelve

Centralizar el registro de herramientas, identificar quién tiene cada una y controlar las devoluciones atrasadas sin depender de registros manuales.

## Funcionalidades

- Registro de herramientas con código único y estado.
- Registro de contratistas.
- Préstamos con fechas de entrega, vencimiento y devolución.
- Validación de préstamos duplicados y contratistas con devoluciones vencidas mediante `Prestamo.clean()`.
- Administración de registros, búsqueda y filtros desde Django Admin.

Las validaciones del modelo se ejecutan cuando se invoca la validación correspondiente, como en los formularios del administrador. No constituyen por sí solas una garantía de integridad ante escrituras concurrentes.

## Tecnologías

| Tecnología | Uso |
| --- | --- |
| Python y Django | Backend y reglas de negocio |
| PostgreSQL | Persistencia relacional |
| Django REST Framework | Dependencia configurada para futura API |
| python-dotenv | Configuración desde variables de entorno |

## Modelo de datos

```mermaid
erDiagram
    HERRAMIENTA ||--o{ PRESTAMO : registra
    CONTRATISTA ||--o{ PRESTAMO : recibe
```

## Estructura

```text
BuildCorp/
├── config/       # Configuración y rutas de Django
├── inventario/   # Modelos, administración y migraciones
├── manage.py
└── README.md
```

## Ejecución local

Requisitos: Python, PostgreSQL y una base de datos local con un usuario autorizado. Como aún no existe un archivo de dependencias fijadas, estos comandos son orientativos y deben verificarse en un entorno limpio.

```powershell
git clone https://github.com/Gesgg77/BuildCorp.git
cd BuildCorp
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install "Django>=5.2,<5.3" djangorestframework python-dotenv psycopg2-binary
```

Crear un archivo `.env` local con los datos de una base de desarrollo previamente creada:

```dotenv
DB_NAME=buildcorp_db
DB_USER=buildcorp_user
DB_PASSWORD=REEMPLAZAR_CON_CLAVE_LOCAL
DB_HOST=127.0.0.1
DB_PORT=5432
```

```powershell
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Abrir [Django Admin](http://127.0.0.1:8000/admin/) para registrar herramientas, contratistas y préstamos.

## Próximos pasos

- Fijar versiones de dependencias y agregar `.env.example`.
- Incorporar pruebas de reglas de negocio e integridad de préstamos concurrentes.
- Publicar serializers y endpoints REST con permisos adecuados.
- Incorporar el frontend y documentar su integración.
- Preparar configuración de producción, secretos externos y HTTPS.

## Seguridad y alcance

La configuración actual es de desarrollo. No utilizarla directamente en producción: revisar `DEBUG`, claves, hosts permitidos y permisos de base de datos. No publicar archivos `.env`, credenciales ni datos reales de contratistas.

Proyecto de aprendizaje; no se declara apto para producción.
