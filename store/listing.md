# Chrome Web Store listing

Category: Accessibility (or Tools). Language: English, with a Spanish listing text below.

## Description (English)

No more white flash when you open a page in the dark.

Dark Loading paints a dark background from the very first frame while a page loads, and steps aside as soon as
the page shows its content. Pages that stay blank stay dark too.

- Works by itself, nothing to configure.
- Never changes how a page looks once it has loaded.
- Collects no data and makes no network requests.
- Open source (MIT): https://github.com/breiner2000/chrome-dark-loading

Good to know: websites that are white by design are still white after loading. To darken those too, you can turn
on Chrome's own experimental option at chrome://flags/#enable-force-dark ("selective inversion of non-image elements"). Extensions cannot run on Chrome's
internal pages, the new tab page or the Chrome Web Store.

## Descripción (español)

Sin pantallazo blanco al abrir una página a oscuras.

Dark Loading pinta un fondo oscuro desde el primer fotograma mientras la página carga y se quita en cuanto
aparece el contenido. Las páginas que se quedan en blanco también se ven oscuras.

- Funciona sola, sin configurar nada.
- No cambia el aspecto de la página ya cargada.
- No recoge datos ni hace peticiones de red.
- Código abierto (MIT): https://github.com/breiner2000/chrome-dark-loading

Ten en cuenta: los sitios blancos por diseño siguen blancos al terminar de cargar. Para oscurecerlos también,
activa la opción experimental de Chrome en chrome://flags/#enable-force-dark ("selective inversion of non-image elements"). Las extensiones no pueden actuar en
las páginas internas de Chrome, la pestaña nueva ni la Chrome Web Store.

## Privacy tab

- **Single purpose:** Show a dark background while a web page loads, to avoid the white flash.
- **Host permission justification:** The white flash can happen on any website, so the content script has to run on
  every page at document start. It only adds a temporary background style and removes it when the page paints its
  content. It does not collect or send page content.
- **Remote code:** No, I am not using remote code.
- **Data usage:** leave every data type unchecked and certify the three statements.
- **Privacy policy URL:** https://github.com/breiner2000/chrome-dark-loading/blob/main/PRIVACY.md
