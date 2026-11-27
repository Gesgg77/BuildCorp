# Despliegue EVA3 — pasos y verificaciones

Propuesta: navegador HTTPS -> frontend EC2 (Nginx/React estático) -> API Gateway HTTPS -> backend EC2 (Nginx/Gunicorn/Django) -> RDS PostgreSQL privado. Django static opcional en S3 privado. EventBridge Scheduler -> Lambda -> snapshot RDS y SNS. Confirmar con rúbrica si se requiere otro uso de S3 o respaldo. No modificar EVA2.

## 1. Backend EC2

Clonar en directorio nuevo: git clone -b eva3 https://github.com/Gesgg77/BuildCorp.git buildcorp-eva3 . Usar /srv/buildcorp-eva3 como destino final, propiedad ubuntu. Instalar python3-venv y nginx. Crear .venv, instalar requirements.txt. Copiar .env.example a .env, chmod 600 .env, configurar DJANGO_DEBUG=False, DJANGO_SECRET_KEY (generar nuevo secreto), DJANGO_ALLOWED_HOSTS con dominio backend, CORS_ALLOWED_ORIGINS con URL HTTPS frontend, CSRF_TRUSTED_ORIGINS con dominio backend si corresponde, y credenciales DB. DB_HOST=endpoint RDS, DB_SSLMODE=require (preferir verify-full con CA RDS en producción). RDS sin acceso público: SG TCP 5432 solo desde SG backend. Crear o restaurar BD de prueba antes de migrate; no apuntar a producción sin respaldo y autorización.

Ejecutar .venv/bin/python manage.py check --deploy; migrate; collectstatic --noinput. Copiar plantilla de systemd a /etc/systemd/system/buildcorp-eva3.service, adaptar usuario/ruta, daemon-reload y enable --now. Gunicorn escucha solo 127.0.0.1:8001. Crear virtual host Nginx nuevo con dominio real, nginx -t y reload, obtener certificado HTTPS (Certbot). No reemplazar vhost EVA2. Probar /api/health/ y /api/herramientas/ por HTTPS. Health solo verifica proceso, no BD.

## 2. API Gateway

Crear REST API regional con recurso /api/herramientas/ (GET y OPTIONS, integración HTTP proxy HTTPS al endpoint backend). Configurar OPTIONS de modo que las cabeceras CORS lleguen al navegador y evitar duplicar políticas. Crear stage eva3 con throttling razonable para demostración (ej. 10 req/s y burst 20), probar 200 y respuesta a origin autorizado. Throttling de Gateway es best effort; no sustituye autorización. Las llamadas directas al backend público pueden eludir el límite; para producción preferir integración privada mediante VPC Link y balanceador compatible, o restringir el origen backend con un mecanismo autenticado. No exponer puerto Gunicorn. Ajustar recursos y CORS según tipo de Gateway.

## 3. Frontend EC2

Clonar rama eva3 en otra EC2. Instalar Node 24 y Nginx. Desde frontend ejecutar npm install. Definir VITE_API_BASE_URL=https://ID.execute-api.REGION.amazonaws.com/eva3/api en frontend/.env.production (sin /herramientas; no contiene secretos). npm run build. Servir dist con el vhost de ejemplo, dominio propio y HTTPS; nginx -t antes de reload. Abrir web y revisar Network: GET al Gateway, 200, cabecera CORS correcta. No utilizar localhost en producción.

## 4. S3

Crear bucket privado con bloqueo de acceso público y cifrado. Si se usa para estáticos Django, dar al rol EC2 permisos mínimos de lectura/escritura y listado sobre prefijo django-static, establecer AWS_STORAGE_BUCKET_NAME y AWS_REGION antes de collectstatic. Los archivos se leen con URLs firmadas; comprobar admin, y configurar CORS S3 para el dominio backend si fuentes lo requieren. No guardar contraseñas ni exponer datos de usuarios. Si no hay permiso IAM, conservar staticfiles en EC2 y documentar bloqueo.

## 5. RDS, Lambda y SNS

Habilitar respaldos automáticos de RDS. Crear topic SNS y confirmar suscripción email. Crear Lambda Python con contenido infra/lambda/backup.py y handler backup.lambda_handler. Variables DB_INSTANCE_IDENTIFIER y SNS_TOPIC_ARN. Rol con logs, rds:CreateDBSnapshot sobre instancia/snapshots correspondientes y sns:Publish sobre topic. EventBridge Scheduler rate(7 hours), rol con permiso lambda:InvokeFunction sobre función. Para idempotencia incluir en payload el timestamp programado como time (Scheduler context attribute <aws.scheduler.scheduled-time>). Probar invocación y comprobar snapshot disponible en RDS. El correo confirma solicitud, no finalización. Configurar evento RDS de finalización si la rúbrica exige alerta tras éxito real. Definir retención y borrar snapshots de prueba según política; no borrar backups EVA2.

## 6. Evidencia y límites

Registrar capturas de ambos EC2, RDS, S3, Gateway y stage, CloudWatch/Lambda, SNS y snapshot disponible. Prueba de API, frontend HTTPS y restauración según autorización. Verificar restricciones AWS Academy (IAM, Scheduler, API Gateway y presupuesto). Mantener SG SSH restringido al IP de administración; nunca abrir 5432 ni 8001 a Internet. Configuración y resultados reales pendientes: este repo no acredita recursos creados.
