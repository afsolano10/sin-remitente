# SIN REMITENTE

Muro anónimo de experiencias.

- **Web:** archivos estáticos en GitHub Pages (`index.html`, `leer.html`, `style.css`, `app.js`).
- **Backend:** Apps Script (`apps-script.js`) conectado a una hoja de Google. La hoja es la base de datos y la herramienta de moderación.

```
navegador ──► GitHub Pages (páginas)
navegador ──► Apps Script /exec ──► hoja "stories"
```

## Puesta en marcha del backend

1. Con la cuenta de Google del proyecto, crear una hoja de cálculo. Renombrar la pestaña a `stories`.
2. Fila 1: `timestamp | original | edited | approved`. Seleccionar la columna D desde la fila 2 e insertar casillas (Insertar > Casilla de verificación).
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

- **GitHub:** el repo vive en una organización. Invitar a la nueva persona como owner de la organización y salir.
- **Google:** la hoja y el script pertenecen a una cuenta de Google exclusiva del proyecto. Cambiar contraseña y datos de recuperación a los de la nueva persona. La URL `/exec` no cambia.
- **Antes de traspasar:** borrar las filas rechazadas. La hoja guarda todos los textos recibidos, incluidos los no publicados.
