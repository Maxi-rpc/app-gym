# app-gym

## Identificación del gimnasio

La SPA usa HashRouter. Al iniciar, consulta `resolve-gym` antes de montar
la aplicación. El navegador envía `Origin` y el cliente añade `gym_path`
a las llamadas a Edge Functions. El backend busca la combinación exacta de
host y ruta base en `gym_domains` y exige que el alias y el gimnasio estén
activos. Las rutas después de `#` no intervienen.

| Entorno      | Dirección                           |
| ------------ | ----------------------------------- |
| GitHub Pages | https://maxi-rpc.github.io/app-gym/ |
| Vite local   | http://localhost:5173/app-gym/      |

Para desarrollo, ejecutar `npm ci` y `npm run dev`. Usar el puerto que
indique Vite. Se admite HTTP en localhost y se exige HTTPS en otros hosts.
El alias local apunta al mismo gimnasio y a los mismos datos cuando se usa
el mismo proyecto Supabase. Puede desactivarse desde la base de datos.

## Despliegue coordinado

1. Comprobar el slug del gimnasio en Supabase y aplicar
   `back/migrations/20261230_gym_domains.sql`. El valor inicial es
   `degani-gym`. Si difiere, ajustar la consulta inicial antes de ejecutar
   el SQL. La transacción falla si falta el gimnasio o un alias pertenece
   a otro. La tabla tiene RLS y se administra desde el servidor.
2. Desplegar `resolve-gym` con sus módulos compartidos como función pública
   sin verificación JWT del gateway. Devuelve únicamente el nombre.
   Probar POST con `Origin: https://maxi-rpc.github.io` y
   `?gym_path=%2Fapp-gym%2F`. Verificar 404 para una ruta no registrada.
3. Publicar la SPA y volver a cargar las terminales abiertas. Mientras
   coexistan versiones, mantener los dos alias apuntando al gimnasio original.
4. Redesplegar `get-profile-by-id-2`, `get-terminal-images-2`,
   `terminal-access-2`, `attendance-by-terminal-2` y todas las funciones
   que importen directa o indirectamente `_shared/gym-context.ts`, junto con
   sus dependencias. Mantener la autenticación de las funciones privadas.
   Las versiones anteriores de la SPA no envían la ruta requerida.
5. Probar ambos accesos, perfil, permisos y terminal. Una dirección
   selecciona un gimnasio, pero no autentica al usuario ni al dispositivo.
   Antes de habilitar otro gimnasio, revisar las funciones antiguas que no
   usan el contexto compartido y el control de acceso de la terminal pública.

El directorio `back/` está excluido de Git. Los archivos de Supabase se
despliegan por separado del frontend.
