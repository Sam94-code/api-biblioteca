# API Biblioteca

API REST desarrollada con Node.js, Express y Supabase (PostgreSQL), documentada con Swagger UI y desplegada en Netlify.

## Integrantes
- Lineth Samantha Acosta
- Nazareth Alexandra Navarro Canales

## Tecnologías utilizadas
- Node.js (v22+) y Express
- Supabase (PostgreSQL)
- Swagger UI / OpenAPI 3.0.3
- Netlify Functions

## Endpoints disponibles
- `GET /api/categorias` — Lista todas las categorías
- `GET /api/autores` — Lista todos los autores
- `GET /api/socios` — Lista todos los socios
- `GET /api/libros` — Lista libros (permite filtrar con `?categoria_id=`)
- `GET /api/libros/{id}` — Obtiene un libro por su ID
- `POST /api/libros` — Crea un nuevo libro
- `PUT /api/libros/{id}` — Actualiza un libro existente
- `DELETE /api/libros/{id}` — Elimina un libro por su ID
- `GET /api/prestamos` — Lista todos los préstamos
- `POST /api/prestamos` — Registra un préstamo y descuenta stock
- `PUT /api/prestamos/{id}/devolver` — Marca un préstamo como devuelto y repone stock


## Ejecución en local
1. Instalar las dependencias:
   ```bash
   npm install
   ```

2. Crear un archivo `.env` en la raíz del proyecto con las credenciales de Supabase:
   ```env
   SUPABASE_URL=https://xxxxxxxx.supabase.co
   SUPABASE_SECRET_KEY=tu_llave_secreta
   ```

3. Iniciar el servidor local:
   ```bash
   npx netlify-cli dev
   ```

4. Abrir en el navegador `http://localhost:8888/docs/` para probar los endpoints.
   
