# BuildCorp EVA3

Evolución de EVA2: catálogo de herramientas Django REST Framework + React/Tailwind. Modelos, reglas de negocio y admin originales conservados. El catálogo es público y de solo lectura; contratistas y préstamos se administran por /admin/ con autenticación. No incluye CRUD React ni autenticación API. Verificar contra rúbrica.

## Desarrollo local

1. Crear venv Python 3.12 y ejecutar python -m pip install -r requirements.txt.
2. Copiar .env.example a .env y configurar PostgreSQL existente. No versionar secretos.
3. Ejecutar python manage.py check, python manage.py migrate y python manage.py runserver.
4. En frontend: npm install y npm run dev. Abrir la URL que indique Vite. Autorizar el origen exacto en CORS_ALLOWED_ORIGINS.
5. GET http://127.0.0.1:8000/api/herramientas/ y /api/health/.
6. Pruebas sin PostgreSQL: python manage.py test --settings=config.test_settings. Compilación frontend: npm run build.

## AWS (configuración pendiente en cuenta)

Ver infra/DEPLOY.md. No se crean recursos automáticamente ni se cambian las instancias EVA2. Usar rama eva3 y directorios independientes. Las plantillas requieren dominios, rutas y permisos reales. Configurar una clave Django nueva y rotar cualquier clave anterior expuesta en el historial de Git.
