# Memoria operativa de app-gym

Este archivo mantiene una visión breve y vigente del trabajo de los agentes.
Debe leerse antes de iniciar una tarea y actualizarse al completar un hito. No
reemplaza el historial de Git, issues, pull requests ni documentación técnica.

## Reglas de mantenimiento

- El **orquestador** es el único rol que modifica este archivo para evitar
  conflictos de escritura.
- Registra hechos verificables y decisiones vigentes, no razonamientos largos.
- Nunca incluyas secretos, variables de `.env`, tokens, datos personales o
  credenciales.
- Mantén solo el contexto útil: mueve o elimina detalles obsoletos al cerrar
  una tarea.
- Para cada hito, anota fecha, resultado, verificaciones y próximo paso.

## Estado actual

- **2026-12-30 — Guía de despliegue:** slug confirmado por el usuario.
  El inventario local por imports incluye el resolver nuevo y 49 funciones
  v2, incluida la terminal anterior. Lista con dependencias en
  `back/migrations/20261230_gym_domains_deploy.md`. Sin cambios remotos.

- **2026-12-30 — Dominios, etapa 1:** migración local de `gym_domains`,
  resolver público y resolución compartida por origen y ruta para perfil,
  funciones con contexto y terminal. GitHub Pages y localhost usan
  `/app-gym/`. Build, Deno check y controles focalizados correctos.
  PGlite validó la migración y se simularon solicitudes de la SPA y
  resolución con membresías y roles. Lint global conserva 125 errores y
  12 advertencias, formato global 72 archivos. Pendiente aplicar SQL y
  desplegar según README. No se verificó Supabase remoto.

- **2026-12-30 — Diseño de carrusel de terminal:** tarjeta unificada con la
  galería de imágenes y previsualización en pestañas accesibles para escritorio
  y celular. QA comprobó visualmente modo claro/oscuro, teclado, cambio de
  pestañas y deshacer sin guardar datos. Build, ESLint y Prettier focalizados
  pasaron; lint global mantiene 125 errores/12 advertencias y formato global
  72 archivos previos. El usuario informó que puso en Supabase y probó la
  funcionalidad de acceso; no se verificó individualmente el estado remoto.

- **2026-12-30 — Acceso e historial local:** `terminal-access-2` y RPC deciden
  acceso y guardan intentos con últimos 4 dígitos y etiqueta HMAC por solicitud;
  terminal distingue permitido, denegado e indeterminado. SQL separado programa
  purga de 12 meses si pg_cron está habilitado. QA PGlite simuló decisiones,
  reintentos, duplicados, aislamiento, rollback y limpieza; build y controles
  focalizados pasaron, lint global 125 errores/12 advertencias y formato global
  72 archivos previos. No se aplicó SQL ni desplegó. Pendiente secret estable
  TERMINAL_REQUEST_HMAC_KEY, cron, verificar status global 3, sesiones reales y
  concurrencia; la RPC bloquea client_memberships entre gimnasios y no cubre
  toda mutación concurrente de perfiles/memberships. Legacy attendance-by-
  terminal-2 evita el nuevo historial; auditar consumidores antes de retirarla.
  `back/` está ignorado por Git.

- **2026-12-30 — Presentación de terminal:** móvil con botón y diálogo DNI,
  banner vertical y deslizamiento; escritorio con DNI y banners en columnas.
  QR y cámara se retiraron de la interfaz, sin cambiar backend. La confirmación
  indica registro, no autorización de acceso; el usuario solicita implementar
  mensajes explícitos de permitido/denegado en una etapa posterior. QA probó
  navegador a 390x844 y 1280x800, foco, Escape y DNI vacío, sin registrar una
  asistencia. Build y controles focalizados pasaron; lint global mantiene 125
  errores/12 advertencias y formato global 73 archivos previos. Pendiente probar
  DNI real, teclado virtual y gesto táctil en dispositivo.

- **2026-12-27 — Encuadre del banner en terminal:** el contenedor del carrusel
  limita su altura y muestra la imagen completa con `object-contain`, también
  en la previsualización. Queda pendiente comprobación visual en navegador con
  imágenes reales de distintas proporciones.

- **2026-12-22 — Carrusel de terminal:** selección y orden de banners por gym
  mediante vista Admin y `terminal-banners-2`, con vista previa y borrador de
  sesión. Migración preserva banners visibles, nuevos quedan ocultos, RPC guarda
  atómicamente y detecta versión obsoleta; terminal lee solo seleccionados. QA
  PGlite simuló migración/reejecución, orden, rechazos, cambios de tipo y dos
  gyms. Build y verificaciones focalizadas pasaron; lint global 125 errores y
  12 advertencias previos, formato global 73 archivos previos. Pendiente aplicar
  migración y desplegar tres Edge Functions; validar navegador, Supabase y
  concurrencia real. Ante deadlock PostgreSQL aborta una operación con conflicto
  recuperable. La navegación SPA no advierte en todos los enlaces: conserva el
  borrador en sessionStorage mientras la versión coincida. `back/` está ignorado.

- **2026-12-21 — Imágenes en terminal:** `get-terminal-images-2` ofrece
  lectura pública del logo y banners del gimnasio activo configurado. La terminal
  muestra banners también en móvil y usa logo TailAdmin si falta o falla el logo;
  actualiza datos periódicamente sin bloquear asistencia. Build, lint y formato
  focalizados pasaron; lint y formato globales mantienen fallos previos. QA hizo
  revisión estática, sin navegador ni Supabase real. Pendiente aplicar migración
  anterior de imágenes, desplegar la función pública sin verificación JWT y
  validar terminal anónima, permisos y dispositivos. `back/` está ignorado por
  Git; CURRENT_GYM_SLUG sigue fijo.

- **2026-12-16 — Imágenes por gimnasio:** administración Admin de un logo y
  múltiples banners mediante `images-2`, con bucket público y archivos JPG,
  PNG o WebP de hasta 5 MiB. La migración crea o adapta la tabla y limita un
  logo por gym; registros anteriores sin clasificar se conservan ocultos. Se
  conservan los objetos reemplazados o eliminados para preservar URLs. QA
  PGlite verificó migración, reejecución, unicidad y restricciones simuladas
  de Storage. Build pasó; lint global mantiene 126 errores/12 advertencias y
  formato global 76 archivos previos. Pendiente aplicar SQL, desplegar Edge,
  probar navegador y Supabase reales y definir lectura para la futura vista;
  el bucket es público. `back/` sigue ignorado por Git y el gym activo usa
  CURRENT_GYM_SLUG.

- **2026-12-16 — Estados de productos:** configuración restringida a Admin y
  solo lectura; servicio mantiene `get-product-status-2` para roles 1/2/3 y
  rechaza escrituras locales. Selector de estado en edición de producto muestra
  el valor guardado. Usuario confirmó que `product_status.id = 1` es activo.
  Backend y esquema no cambiaron. Build, Prettier focalizado y diff-check
  pasaron; lint global mantiene 126 errores/12 advertencias y formato global
  76 archivos existentes. QA hizo revisión estática, sin navegador ni Supabase
  remoto. La función legacy `product-status` conserva POST/PUT con service_role:
  bloquearla o retirarla y auditar RLS directo antes de garantizar inmutabilidad.

- **2026-12-16 — Categorías por gimnasio:** migración SQL local agrega
  `gym_id`, `active`, unicidad por gym, FK compuesta y trigger de asignación
  con bloqueo. Una categoría inactiva no puede asignarse a nuevos productos,
  pero puede conservarse en uno existente. `product-categories-2` administra
  categorías como Admin; `get-product-categories-2` lista activas del gym para
  roles 1/2/3. La SPA permite administrarlas y conserva el selector de una
  categoría inactiva ya asignada. QA PGlite verificó guardas de backfill,
  reejecución con dos gyms, unicidad, FK, trigger y permisos. Build pasó;
  lint global informó 126 errores/12 advertencias y formato global 76 archivos.
  Pendiente validar PostgREST, navegador, concurrencia y venta con categoría
  inactiva en entorno real. La función legacy `product-categories` conserva
  escrituras con service_role y debe retirarse o protegerse al desplegar;
  `get-products` legacy tiene embed ambiguo tras la segunda FK. `back/` está
  ignorado por Git; no se aplicó SQL ni se desplegó Supabase.

- **2026-12-15 — Servicios por gimnasio:** implementación local `services-2`
  con administración Admin y lectura operativa Admin/Profesor, `gym_id` y
  FK compuesta de membresías, y snapshots de nombre/duración por período.
  Migración SQL requiere previamente `20261210_gym_payment_methods.sql`;
  backfill inicial exige exactamente un gym activo y rechaza membresías de
  otros gyms. Los snapshots antiguos se estiman con el servicio actual. QA
  PGlite verificó backfill/repetición multi-gym, aislamiento de cobro,
  inactivación y abono parcial, corrección por snapshot y permisos. Build
  pasó; lint global 128 errores/11 advertencias y formato global 78 archivos.
  Pendiente validar Edge/PostgREST, navegador, concurrencia y dos gimnasios
  en Supabase. La Edge legacy `services` puede escribir usando service_role:
  retirarla o bloquearla antes de liberar. Auditar función remota sin código
  `get-memberships-client-by-id`: revocar SELECT sobre services podría afectar
  su lectura y no se verificaron sus históricos. `back/` está ignorado por Git.
  No reejecutar migración anterior de medios tras esta sin volver a aplicar
  la de servicios: reemplaza la RPC de registro por una versión anterior.

- **2026-12-15 — Revalidación de medios de pago:** QA ejecutó en PGlite
  `qa.mjs` con éxito: migración y reejecución, auditoría e idempotencia,
  aislamiento, permisos, rechazo sin efectos parciales, cobro parcial a PAID,
  venta e históricos. Build pasó y ESLint focalizado no dio errores (dos
  advertencias de dependencias en formularios de venta). No se ejecutaron
  concurrencia con sesiones independientes ni integración Supabase remota;
  los bloqueos FOR SHARE fueron revisados estáticamente. Sigue pendiente
  verificar despliegue, permisos reales y aislamiento en el entorno remoto.

- **2026-12-10 — Medios de pago por gimnasio:** implementación local de
  `gym_payment_methods`, migración SQL con backfill único, API administrativa,
  lectura operativa filtrada y validación transaccional en cobros y ventas.
  La migración revoca la ejecución de RPC legacy de registro: requiere coordinar
  despliegue. QA informó pruebas SQL iniciales en PGlite satisfactorias para
  backfill/repetición, métodos deshabilitados, cobros y ventas; la auditoría y
  concurrencia quedaron pendientes por interrupción del agente. No se aplicó
  SQL ni se desplegó en Supabase. `back/` está ignorado por Git; requiere
  versionado explícito. Revisar permisos y vías directas antes de producción.

- **2026-12-10 — Métodos de pago, fase 1:** configuración, ruta y submenú
  exclusivos de Admin en modo solo lectura. Se retiraron altas/ediciones de
  la vista y los métodos create/update del servicio rechazan localmente con
  contrato compatible con formularios legacy. `getAll()` conserva exactamente
  `get-payment-methods-2`, su contrato y permisos [1,2,3]; cobros y ventas
  rápidas/manuales conservan su lectura operativa. Sin cambios backend ni SQL;
  hashes de GET, legacy y esquema verificados contra baseline. Build,
  ESLint del servicio, Prettier focalizado y diff-check pasaron; lint global
  mantiene 136 errores/9 advertencias y formato global falla en 81 archivos
  existentes. QA fue estática, sin navegador ni llamadas autenticadas remotas.
  La función legacy conserva PUT si sigue desplegada; no se auditó RLS directo.
  Se pospone `gym_payment_methods`: el próximo alcance será planificar cómo
  cada gimnasio habilita solo los medios de pago que acepta.

- **2026-12-10 — Estados de pago v2:** se creó `payment-status-2`, con
  `GET` exclusivo de Admin mediante membership activa del gym confiable y
  métodos de escritura rechazados con 405. La SPA consume el nuevo endpoint;
  ruta/submenú exclusivos de Admin y vista solo lectura. create/update del
  servicio rechazan localmente con contrato compatible con forms legacy.
  SQL, helpers, función legacy, RPCs y códigos PARTIAL/PAID permanecen intactos.
  QA confirmó build, ESLint de servicio/Function, Prettier focalizado y
  diff-check correctos. Lint global mantiene 136 errores/9 advertencias y
  formato global falla en 81 archivos existentes. No hubo pruebas de navegador
  ni integración autenticada remota. Pendiente desplegar `payment-status-2`
  con sus helpers y validar sesiones reales; `back/` sigue ignorado por Git.
  La legacy conserva PUT si sigue desplegada; las escrituras directas mediante
  RLS no se auditaron.

- **2026-12-10 — Estados de membresía v2:** se creó `membership-status-2`,
  que autoriza `GET` solo a Admin mediante membership activa del gym confiable
  y rechaza escrituras con 405. La SPA consume el nuevo endpoint; la ruta y el
  submenú son exclusivos de Admin y la pantalla es de solo lectura. Los métodos
  create/update del servicio devuelven rechazo local compatible con los
  formularios legacy que siguen compilando. No se modificaron SQL, helpers,
  catálogo ni flujos operativos de pagos/asistencia. QA confirmó build,
  ESLint de servicio/Function, Prettier focalizado y diff-check correctos;
  lint global mantiene 136 errores/9 advertencias y formato global falla en
  81 archivos preexistentes. No hubo pruebas de navegador ni integración
  autenticada remota. Pendiente desplegar `membership-status-2` con sus helpers
  y validar matriz de roles; `back/` sigue ignorado por Git. La legacy conserva
  PUT si sigue desplegada y las escrituras directas por RLS no se auditaron.

- **2026-12-10 — Estados de usuario v2:** se creó `user-status-2`, con
  `GET` autorizado para Admin y Profesor mediante membership activa del gym
  confiable; los métodos de escritura responden 405. El servicio de la SPA
  consume esta función y rechaza altas/ediciones localmente con contrato
  compatible con formularios legacy. La ruta y el menú de configuración son
  exclusivos de Admin y la vista es de solo lectura. Los selectores de estados
  de Clientes/Profesores conservan acceso de lectura para Profesor. Sin cambios
  SQL ni de helpers compartidos. Build, ESLint de servicio/Function, Prettier
  focalizado y diff-check pasaron; lint global mantiene 136 errores/9
  advertencias preexistentes (6 en UserStatus) y formato global falla en 81
  archivos existentes. QA realizó revisión estática; no hubo prueba de navegador
  ni integración autenticada remota. Pendiente desplegar `user-status-2` con
  sus helpers y validar sesiones/roles. `back/` sigue ignorado por Git. La
  función legacy se preservó: su PUT, si sigue desplegado, mantiene una vía de
  edición pendiente de retirar; no se auditaron escrituras directas por RLS.

- **2026-11-14 — Roles v2 solo lectura para Admin:** la ruta y la entrada de
  menú de `/configurations/roles` quedaron restringidas al rol `Admin`; la
  página dejó de exponer altas y ediciones. El listado consume la Edge Function
  `roles-2`, que admite solo `GET`, resuelve la membership activa del gym
  configurado y exige `ADMIN_ROLE_ID = 1`, sin consultar el legado
  `user_roles`. La función legacy `roles` se conserva sin cambios; el catálogo
  global de roles permanece sin mutaciones hasta introducir PlatformAdmin.

- **2026-10-24 — Configuración de agentes:** se incorporaron los perfiles de
  orquestador, frontend, backend y QA en `.agents/`, junto con una plantilla
  de delegación. El perfil backend cubre Supabase, TypeScript de Edge
  Functions, SQL, RPC, RLS y contratos de datos.
- **2026-10-24 — Vista de Imágenes:** se agregó la configuración
  `/configurations/images`, con entrada de menú y acceso para `Admin` y
  `Profesor`. La vista ofrece búsqueda, previsualización y confirmación de
  borrado. Su CRUD consume `imagesService` y la Edge Function `images` con
  `GET`, `POST`/`PUT` multipart y `DELETE`. El esquema ahora define
  `public.images` con metadatos, auditoría y asociación por `gym_id`; queda
  pendiente aplicar el DDL, desplegar y validar ese backend.
- **Calidad conocida:** `npm run build` completó correctamente durante la
  configuración y tras la vista de Imágenes (solo advertencia de chunk de
  Vite). `npm run lint` falla por 113 errores y 9 advertencias preexistentes
  ajenos al cambio; `npm run format:check` falla por formato en 93 archivos
  existentes. Las comprobaciones focalizadas de los archivos de Imágenes
  pasaron.
- **2026-10-26 — Primera fase de login multi-gym:** se reemplazó la fuente de
  autorización del contexto de sesión por `gym_memberships` y
  `gym_membership_roles`; `get-profile-by-id-2` autentica por JWT, resuelve
  `profiles.auth_user_id` y devuelve perfil, gimnasio y roles. El tenant
  actual se fija del lado backend con `CURRENT_GYM_SLUG` (configurar
  `degany-gym` para este despliegue), por lo que memberships activas de otros
  gyms no se mezclan. Se extrajeron helpers de respuesta y membership/roles.
  El DDL de referencia eliminó la unicidad individual de
  `gym_memberships.profile_id`, manteniendo la pareja única `(gym_id,
profile_id)`. La función antigua y los consumidores legacy de `user_roles`
  fuera del login aún coexisten.
- **2026-10-31 — Clientes multi-gym:** se crearon las Edge Functions v2
  `get-client-all-2`, `get-client-by-id-2`,
  `get-client-by-custom-search-2`, `create-client-2`, `update-client-2`,
  `update-client-profile-2` y `remove-client-2`, compartiendo la autorización por membership del gym
  confiable `degani-gym`. La SPA de Clientes ya las invoca. El alcance de un
  cliente se determina por `gym_memberships` y `gym_membership_roles` con rol
  Cliente (id 4), sin duplicar `gym_id` en `client_profile`; el alta crea ambas
  relaciones y la baja desactiva solo la membership del gym actual.
- **2026-10-31 — Corrección de listado de Clientes v2:** los embeds de
  `gym_memberships` en listado y búsqueda declaran explícitamente la FK
  `gym_memberships_profile_id_fkey`, necesaria porque la tabla también apunta
  a `profiles` mediante `created_by` y `updated_by`. `get-client-all-2` acepta
  nuevamente el orden por `user_id` expuesto por la SPA. Prettier, ESLint
  focalizado y build pasaron; queda desplegar estas dos funciones antes de la
  prueba remota.
- **2026-10-31 — Plan de Profesores multi-gym:** se relevó
  `src/pages/Employeers` y `employee.service.ts`. Sus cinco operaciones aún
  consumen funciones legacy que autorizan y devuelven `user_roles`; la creación
  y el borrado asumen que `profiles.id` coincide con `auth.users.id`, y el
  borrado elimina la cuenta global. La migración deberá crear funciones v2
  aisladas por el gym confiable para listar, leer, crear, actualizar el perfil
  y datos laborales, y desactivar solamente la membership actual. Los tabs de
  detalle consumen servicios legacy de membresías, pagos y asistencia y no se
  incluirán ni modificarán en este alcance. `gym-membership.ts` es un helper
  compartido y debe conservar íntegro su comportamiento actual; cualquier
  helper de empleados se añadirá sin regresiones. El rol Profesor confirmado
  para la membership es `EMPLOYEE_ROLE_ID = 2`.
- **2026-10-31 — Profesores multi-gym implementado:** se agregaron las Edge
  Functions v2 `get-employee-all-2`, `get-employee-by-id-2`,
  `create-employee-2`, `update-employee-2`, `update-employee-profile-2` y
  `remove-employee-2`. `gym-context.ts` incorpora `EMPLOYEE_ROLE_ID = 2` y
  `getActiveEmployeeInGym`, sin modificar `gym-membership.ts`. El CRUD se
  aísla al gym confiable, obtiene roles sólo desde `gym_memberships` y
  `gym_membership_roles`, y la baja desactiva sólo la membership del gym
  actual. La SPA consume los endpoints v2; la edición de perfil dejó de
  invocar `update-profile`. Los tabs de detalle no fueron modificados.
  Prettier y ESLint focalizados pasaron, al igual que `npm run build` (con la
  advertencia conocida de chunk). `npm run lint` y `npm run format:check`
  continúan fallando por la línea base: 136 errores/9 advertencias y 87
  archivos de formato, respectivamente. Las funciones bajo `back/` siguen
  ignoradas por Git y requieren despliegue/versionado explícito.
- **2026-10-31 — Diagnóstico de prueba remota de Profesores:** invocar
  `get-employee-by-id-2` devolvió `Name and last_name are required`, mensaje
  que no existe en su handler local y que sólo emiten `create-employee-2` o
  los endpoints de actualización de perfil. Antes de cambiar código debe
  verificarse y corregirse el despliegue remoto/selección de función. Una vez
  desplegado el handler correcto, la prueba debe enviar el UUID de
  `profiles.id`; usar `auth.users.id` puede producir un `Not found` legítimo
  porque el modelo multi-gym ya no asume que ambos IDs coinciden.
- **2026-10-31 — Asistencias multi-gym implementado:**
  `back/schemas/supabaseSchemas.sql` declara `gym_id` con índice y FK a
  `gyms` para `attendance` y `client_memberships`; además, FKs compuestas
  garantizan que el cliente, la asistencia y la membresía comercial pertenezcan
  al mismo gimnasio. Se agregaron las funciones v2
  `get-attendance-all-2`, `get-attendance-by-id-2`,
  `get-attendance-by-user-id-2`, `create-attendance-by-qr-2`,
  `update-attendance-by-id-2`, `remove-attendance-2` y
  `attendance-by-terminal-2`, con `gym_id` resuelto de una fuente confiable y
  sin usar `user_roles`. `attendance.service.ts` ya invoca sólo esos endpoints.
  El terminal resuelve el gym mediante `CURRENT_GYM_SLUG` y exige el nuevo env
  `TERMINAL_PROFILE_ID` para su auditoría, sustituyendo el UUID fijo. Build y
  validaciones focalizadas pasaron; lint global mantiene 136 errores y 9
  advertencias preexistentes, y format global 84 archivos preexistentes. Antes
  de liberar se debe aplicar DDL/backfill, configurar `TERMINAL_PROFILE_ID`,
  desplegar las funciones y validar los casos multi-gym remotos. Los archivos
  de `back/` siguen ignorados por Git y deben versionarse o desplegarse de
  forma explícita.

- **2026-10-31 — Plan de Pagos multi-gym:** se acordó migrar las cinco
  operaciones de pagos de membresías de `src/pages/Payments` mediante Edge
  Functions v2 y RPCs nuevas, conservando las legacy. La RPC de alta se
  llamará `register_membership_payment_v2`; la de actualización de fecha,
  `update_membership_payment_date_v2`. El alcance aísla cada operación por
  `client_memberships.gym_id`, usa `profiles.id` del actor como empleado y
  valida su membership activa de Profesor. No requiere nuevas columnas ni
  backfill: períodos y pagos heredan el gym a través de su membresía. Catálogos
  de servicios, métodos y estados de pago siguen fuera de alcance y globales.
- **2026-10-31 — Pagos multi-gym implementado:** se agregaron las Edge
  Functions v2 `get-membership-payments-all-2`,
  `get-membership-payments-by-id-2`, `register-membership-payment-2`,
  `update-membership-payment-2` y `remove-membership-payment-2`, además de
  las RPCs `register_membership_payment_v2` y
  `update_membership_payment_date_v2`. Todas se aíslan por
  `client_memberships.gym_id`, autentican mediante el contexto de gym y no
  consultan `user_roles`; el cobro usa el `profiles.id` del actor y exige que
  sea Profesor activo. Las cinco funciones reutilizan `jsonResponse` y
  `corsPreflightResponse` de `_shared/json-response.ts`; `payments.service.ts`
  consume sólo estos endpoints. No hubo DDL ni backfill. Prettier y ESLint focalizados, `git diff --check` y
  build pasaron; lint global conserva 136 errores/9 advertencias y format
  global 83 archivos preexistentes. Antes de liberar hay que aplicar las dos
  RPCs, desplegar las cinco funciones y validar remotamente dos gyms. Los
  archivos de `back/` siguen ignorados por Git y requieren despliegue o
  versionado explícito.

- **2026-11-01 — Productos multi-gym implementado:** el esquema de referencia
  ya incorpora `gym_id` y FKs compuestas para `products`, `stock_movements`,
  `product_sales` y `product_sale_items`. Se agregaron las RPCs
  `adjust_product_stock_v2` y `register_product_sale_v2`, junto con doce Edge
  Functions v2 para productos, inventario, ventas y los GET de sus catálogos
  globales. La SPA de Products consume sólo los endpoints v2. El stock se
  calcula en servidor y las ventas agrupan ítems, bloquean productos y crean
  venta, ítems y movimientos en una transacción. Los listados de movimientos y
  ventas declaran sus FKs de embed explícitamente para evitar ambigüedad entre
  las FKs simples y compuestas. Roles de inventario: 1/2/3;
  ventas: 1/2. Build, Prettier focalizado y `git diff --check` pasaron; lint y
  format globales mantienen la línea base (136 errores/9 advertencias y 82
  archivos, respectivamente). Antes de liberar hay que aplicar ambas RPCs,
  desplegar las doce Functions, confirmar que `product_status.id = 1` es el
  estado activo y validar remotamente el aislamiento de dos gyms. `back/`
  continúa ignorado por Git y requiere despliegue/versionado explícito.

## Tarea activa

- Resolver el estado/pantalla para usuarios sin acceso al gym configurado;
  luego desplegar y validar la primera fase de login.

## Decisiones vigentes

- Arquitectura de trabajo: orquestador + frontend + backend + QA.
- Los cambios que involucren Supabase requieren consultar
  `back/schemas/supabaseSchemas.sql` antes de implementarse.
- QA documenta pruebas manuales mientras no exista un script de pruebas
  automatizadas.
- Un perfil puede pertenecer a varios gimnasios. El contexto compartido
  valida su membresía y roles para el gimnasio resuelto en cada petición.

## Próximos pasos

1. Implementar una salida controlada para usuarios sin membership activa en el
   gym configurado, o con ese gym inactivo/inexistente.
2. Aplicar en Supabase remoto `ALTER TABLE public.gym_memberships DROP
CONSTRAINT IF EXISTS gym_memberships_profile_id_key;`, revisar RLS para el
   perfil actual, memberships, gyms y roles, y desplegar `get-profile-by-id-2`
   con sus helpers. `back/` está ignorado por Git, por lo que estos archivos no
   quedan versionados sin cambiar esa regla o agregarlos forzadamente.
3. Aplicar `20261216_gym_images.sql`, desplegar `images-2` y validar permisos,
   Storage y aislamiento en Supabase; definir lectura para vistas futuras.
4. Revisar y clasificar manualmente imágenes antiguas si existen.
5. Abordar la línea base de lint y formato en una tarea separada.
6. Desplegar las ocho funciones v2 de Clientes (incluido
   `_shared/gym-context.ts`) antes de publicar la SPA. Auditar y versionar la
   función desplegada `get-memberships-client-by-id`, que no existe en
   `back/functions`; las pestañas de membresías, pagos y asistencia todavía
   requieren su propio aislamiento por `gym_id`.
7. Aplicar el backfill y las restricciones de `gym_id` de asistencias y
   membresías comerciales, configurar `TERMINAL_PROFILE_ID` y desplegar las
   siete funciones v2 de Asistencias antes de publicar la SPA.
8. Aplicar `register_membership_payment_v2` y
   `update_membership_payment_date_v2`, desplegar las cinco Edge Functions de
   Pagos v2 y validar en remoto aislamiento por gym, pagos parciales y
   corrección de fechas antes de publicar la SPA.
9. Aplicar `adjust_product_stock_v2` y `register_product_sale_v2`, desplegar
   las doce Functions v2 de Productos y validar en remoto aislamiento entre dos
   gyms, concurrencia de stock/ventas y el mapeo `auth.users` a `profiles`.
