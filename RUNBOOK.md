# Runbook
- Caída: revisar `docker ps` y `docker logs inventario`; reiniciar con `docker restart inventario`; comprobar GET /health.
- Error 5xx: buscar "level":"error" en los logs, reproducir la petición y revertir si empezó tras un cambio.
- Saturación: ejecutar `npm run carga`, revisar CPU y memoria con `docker stats`.
- Login bloqueado (429): reiniciar el servicio (limitación conocida).
- Despliegue fallido / rollback: etiquetar cada imagen (inventario:v1, v2) y volver a ejecutar la etiqueta anterior. Los datos en memoria se pierden.
