# Browser Hub

Browser Hub es un panel web personal para guardar marcadores por categorías y buscar en Google desde un mismo lugar. Puedes encontrar un enlace por su nombre o URL y elegir entre búsqueda web, imágenes, vídeos, mapas y noticias.

![Browser Hub en español, con la biblioteca de marcadores y el tema oscuro](docs/images/browser-hub.png)

## Funciones

- **Biblioteca de marcadores.** Añade, edita y organiza enlaces. Filtra por nombre o URL y cambia de categoría con el ratón o las flechas del teclado.
- **Perfiles locales.** Cada perfil guarda sus propios marcadores, categorías y preferencias. Los datos de versiones anteriores pasan al perfil **User**.
- **Interfaz personalizable.** Elige español o inglés, modo claro u oscuro y un color de acento. La barra lateral se puede plegar en escritorio y se adapta a pantallas pequeñas.
- **Copias de seguridad.** Exporta o importa la biblioteca del perfil activo en formato JSON desde Ajustes.

Los perfiles y las preferencias se guardan en el almacenamiento local del navegador. La aplicación está desarrollada con React, TypeScript, Vite y Material UI.

## Desarrollo local

```sh
npm ci
npm run dev
```

Usa `npm run lint`, `npm test` y `npm run build` para revisar, probar y compilar el proyecto.

Creado por [Albert Castiñeira](https://www.albertcasti.com).
