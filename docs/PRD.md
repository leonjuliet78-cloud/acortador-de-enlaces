# PRD · BaseLink

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno | Juliet Rosaura Piñero Leon |
| Proyecto n.º | 36 |
| Sitio de referencia | Bitly |
| Compañero revisor | Por asignar |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

Las direcciones web (URLs) largas y con parámetros son difíciles de copiar, se rompen en mensajes y no permiten saber cuántos clics reciben. Quienes comparten enlaces a diario —como estudiantes, creadores de contenido y comercios— necesitan acortar URLs rápido, redirigir sin demoras y ver estadísticas claras de uso.

## 2. Usuarios

- **Usuario principal:** Persona que acorta enlaces desde su teléfono o computadora y revisa cuántos clics tuvo cada uno.
- **Usuario secundario:** Administrador que consulta el resumen general de enlaces y clics del sistema y modera enlaces.

## 3. Objetivo y métrica de éxito

Un usuario crea un enlace corto en menos de 5 segundos y cada redirección suma el clic y responde en menos de 100 ms.

## 4. Alcance del MVP

1. Acortar URLs largas generando códigos en Base62 (`encodeBase62`).
2. Redirigir desde el código corto hacia la URL original y sumar +1 a los clics en PostgreSQL.
3. Listar, buscar y ordenar enlaces (por clics o fecha) y eliminar los que ya no sirvan.
4. Mostrar estadísticas de clics mediante gráficos dibujados en Canvas o SVG.
5. Importar y exportar enlaces en formato CSV.
6. Iniciar sesión y registrarse con roles (`user` y `admin`).
7. Leer códigos QR con la cámara del dispositivo como entrada alternativa.

### Funcionalidades → carpetas de `src/` (screaming architecture)

| Funcionalidad | Carpeta |
| --- | --- |
| Enlaces y redirección | `src/links` |
| Analíticas y gráficos | `src/analytics` |
| Usuarios y roles | `src/users` |

## 5. Fuera de alcance

- Dominios personalizados pagos.
- Páginas tipo "link-in-bio" o publicidad antes de redirigir.
- Pasarelas de pago o cobros por suscripción.

## 6. Requisitos funcionales

| ID | Requisito | Prioridad (alta, media, baja) |
| --- | --- | --- |
| RF-01 | Validar URL y generar código corto con Base62. | alta |
| RF-02 | Redirigir por código corto e incrementar clics en PostgreSQL. | alta |
| RF-03 | Listar, buscar, ordenar y eliminar enlaces. | alta |
| RF-04 | Autenticación con roles (`user` y `admin`). | alta |
| RF-05 | Graficar estadísticas de clics en Canvas o SVG. | media |
| RF-06 | Importar y exportar enlaces en CSV. | media |
| RF-07 | Escanear códigos QR desde la cámara. | baja |

## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

<pre class="mermaid">
erDiagram
  USERS ||--o{ LINKS : crea
  LINKS ||--o{ CLICK_EVENTS : registra
  USERS {
    int id PK
    text email UK
    text password_hash
    text role
    timestamptz created_at
  }
  LINKS {
    int id PK
    int user_id FK
    text original_url
    text code UK
    int clicks
    timestamptz created_at
  }
  CLICK_EVENTS {
    int id PK
    int link_id FK
    text referrer
    timestamptz clicked_at
  }
</pre>