# Dark Loading

[English](README.md)

Todas las páginas oscuras en Chrome, también las que son blancas por defecto y también mientras cargan. Son dos piezas:

- **Esta extensión** pinta el fondo oscuro antes del primer fotograma y se quita cuando la página muestra su contenido.
- **El modo oscuro automático de Chrome** oscurece la página ya cargada y respeta las que ya son oscuras.

No pide permisos extra, no guarda datos ni hace peticiones.

## Instalar

1. Abre `chrome://extensions` y activa **Modo de desarrollador**.
2. **Cargar descomprimida** → carpeta `extension/`.
3. Para incógnito: **Detalles → Permitir en modo incógnito**.
4. Abre `chrome://flags/#enable-force-dark`, elige **Enabled with selective inversion of non-image elements** y
   pulsa **Relaunch**. Con **Enabled** a secas también se invierten las imágenes pequeñas: un icono negro se ve blanco.
5. Configuración → Aspecto → Modo: **Oscuro** (o Dispositivo, con el sistema en oscuro).

Tras editar un archivo, pulsa recargar en la tarjeta de la extensión.

## Límites

Chrome no deja actuar a las extensiones en `chrome://`, la página de nueva pestaña ni la Chrome Web Store:
ahí manda el tema de Chrome (Configuración → Aspecto → Modo).

## Pruebas

`pnpm install && pnpm test` graba los fotogramas en el Chrome instalado, con y sin la extensión.
`node test/flash.mjs --live` hace lo mismo con páginas reales. Las capturas quedan en `test/out/`.

## Licencia

[MIT](LICENSE). Política de privacidad: [PRIVACY.md](PRIVACY.md).
