# Mi 2026 · Cafetería UNEMI

La tarjeta de Inicio y Opciones abre un resumen personal del usuario. Se consulta únicamente el historial 2026 de pedidos entregados y sus productos, paginado e independiente de la cafetería seleccionada. Las fechas y rachas se calculan en America/Guayaquil. Se excluyen pedidos cancelados; se utiliza la fecha de creación del pedido para clasificar el año. No se consultan comentarios de calificaciones ni se muestran nombres de otros usuarios.

## Activación del ranking anual
Ejecutar `supabase/migrations/20261221000000_cafe_2026_rank.sql` en el SQL Editor del proyecto correspondiente de Supabase. El resto del resumen funciona si la función aún no existe. El ranking usa la cantidad de pedidos entregados, con empates según RANK(). El cliente no descarga historiales de otros usuarios.

**Nota de seguridad:** el proyecto existente autentica con login_user y utiliza una cookie app_session en cliente, no un JWT de Supabase. El RPC sigue el patrón del ranking mensual: recibe un UUID y devuelve solamente su posición y el total de participantes, no detalles ni identidades de terceros. Revisar las políticas de acceso y migrar a una identidad verificable en servidor si se necesita garantizar que el solicitante es titular del UUID. No usar el RPC del ranking para autorizar operaciones.

No hace falta añadir dependencias. Los tipos de letra locales tienen licencias OFL en public/fonts/recap/. La ilustración original se almacena como un único WebP.

- Compilación: `npm ci && npm run build`.
- Prueba de cálculos: `node scripts/test-recap-2026.mts` (Node 22.18+).
- El resumen se recalcula cada vez que se abre; no crea copias de datos de usuarios ni persiste un snapshot anual.
