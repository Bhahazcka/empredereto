# Reto: ¿cuánto vale tu hora de trabajo?

Página interactiva (HTML + CSS + JavaScript) lista para GitHub y Vercel. No necesita instalación ni build.

## Estructura

```
reto-hgw/
├── index.html           # Estructura de la página
├── css/styles.css       # Estilos y diseño responsive
├── js/config.js         # Configuración editable (enlace de WhatsApp, meta por hora)
├── js/app.js            # Lógica, sonidos y confeti
├── assets/favicon.svg   # Ícono
├── manifest.webmanifest # Datos para instalar como app en el celular
├── vercel.json          # Cabeceras de seguridad y caché
└── robots.txt
```

## Cómo cambiar cosas

- **Enlace del botón "VER UNA SOLUCIÓN"** y **meta por hora**: edita `js/config.js`.
- **Colores**: variables `--verde-oscuro`, `--verde-medio` y `--verde-claro` al inicio de `css/styles.css`.

## Publicar

1. Sube la carpeta a un repositorio de GitHub (los archivos deben quedar en la raíz del repo).
2. En Vercel: **Add New → Project**, elige el repositorio y pulsa **Deploy**.
   - Framework Preset: **Other**. Sin comando de build y sin directorio de salida.
