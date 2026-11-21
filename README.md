# SIN REMITENTE

Muro anónimo de experiencias.

- **Web:** archivos estáticos en GitHub Pages (`index.html`, `leer.html`, `style.css`, `app.js`).
- **Backend:** Apps Script (`apps-script.js`) conectado a una hoja de Google. La hoja es la base de datos y la herramienta de moderación.

```
navegador ──► GitHub Pages (páginas)
navegador ──► Apps Script /exec ──► hoja "stories"
```

## Puesta en marcha del backend

1. Crear una hoja de cálculo de Google. Renombrar la pestaña a `stories`.
2. Fila 1: `timestamp | original | edited | approved`. No insertar casillas a mano: cada fila nueva llega con su casilla de `approved`.
3. Extensiones > Apps Script. Borrar el contenido, pegar `apps-script.js`, guardar.
4. Implementar > Nueva implementación > Tipo: Aplicación web. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier usuario**. Autorizar.
5. Copiar la URL que termina en `/exec` y ponerla en la línea 1 de `app.js`. Hacer push.

Para cambiar el código después: Implementar > Gestionar implementaciones > editar (lápiz) > Versión: nueva. **No** crear una implementación nueva: cambia la URL.

## Configuración

- `app.js`, línea 1: URL del Apps Script.
- El tema del muro va en la línea `.sub` de `index.html` y `leer.html`.

## Moderación

La hoja `stories` es la única herramienta.

- **Textos nuevos** llegan sin aprobar. No se publican hasta que alguien los apruebe.
- **Publicar:** marcar `approved`.
- **Editar:** escribir la versión corregida en `edited`. La web muestra `edited` si tiene contenido; si no, `original`.
- **Tachar un dato:** en `edited`, sustituirlo por `[tachado]`. No dejar el dato real al lado.
- **Qué tachar:** nombres, teléfonos, direcciones, lugares de trabajo, centros de estudio y cualquier dato que señale a una persona concreta.
- **Despublicar:** desmarcar `approved`.

## Traspaso del proyecto

- **Antes de traspasar:** borrar las filas rechazadas. La hoja guarda todos los textos recibidos, incluidos los no publicados.
- **GitHub:** Settings > Transfer ownership a la cuenta de la nueva persona. La URL de la web cambia a `<su-usuario>.github.io/sin-remitente` y la anterior deja de funcionar.
- **Google:** compartir la hoja y transferirle la propiedad (tiene que aceptarla). La nueva persona abre Extensiones > Apps Script, crea una implementación nueva de Aplicación web (Ejecutar como: Yo, Acceso: Cualquier usuario) y pone la nueva URL `/exec` en la línea 1 de `app.js`. Mientras tanto, la implementación anterior sigue funcionando a nombre de la persona original.
