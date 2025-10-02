# Backend de Sothara Air Quality Monitor

Este es el servidor backend construido con Node.js y Express para manejar APIs y datos de NASA TEMPO.

## Estructura de carpetas

```
backend/
├── controllers/         # Lógica de controladores que manejan las solicitudes y respuestas.
├── migrations/          # Scripts de migraciones para la base de datos (e.g., SQL para Supabase).
├── routes/              # Definición de rutas API y endpoints.
├── services/            # Servicios para integración con APIs externas como NASA TEMPO y Supabase.
├── .env.example         # Ejemplo de variables de entorno para configuración.
├── package.json         # Dependencias y scripts del proyecto.
└── server.js            # Punto de entrada del servidor.
```

### Carpetas adicionales sugeridas
- `models/`: Para definir esquemas de datos o modelos de base de datos (e.g., si se integra MongoDB o SQL).
- `middlewares/`: Para middlewares personalizados, como autenticación o logging.
- `config/`: Para archivos de configuración, como database.js o api.js.
- `utils/`: Para funciones utilitarias, como helpers para manejo de errores o formateo.

## Configuraciones necesarias
- **.env**: Copia `.env.example` a `.env` y configura variables como PORT (puerto del servidor), TEMPO_API_KEY (clave API para NASA TEMPO), SUPABASE_URL y SUPABASE_ANON_KEY (credenciales para Supabase).
- **Configuración de APIs Externas**:
  Para habilitar la obtención de datos reales de las APIs externas, configura las siguientes variables de entorno en tu archivo `.env`:
  - `NASA_EARTHDATA_USERNAME`: Tu nombre de usuario de NASA Earthdata para la API de TEMPO.
  - `NASA_EARTHDATA_PASSWORD`: Tu contraseña de NASA Earthdata para la API de TEMPO.
  - `OPENAQ_API_KEY`: (Opcional) Tu clave API de OpenAQ para datos de calidad del aire a nivel del suelo.
  - `OPENWEATHER_API_KEY`: Tu clave API de OpenWeatherMap para datos meteorológicos.

  Si estas variables no están configuradas, el sistema utilizará datos simulados para las APIs correspondientes. Puedes verificar el estado de la configuración de la API a través del endpoint `/api/config`.
- **Dependencias**: Instala con `npm install`. Incluye Express, Axios para llamadas API, @supabase/supabase-js para la base de datos, etc. Actualiza con `npm update`.
- **Otras**: Configura CORS si es necesario para el frontend, y considera agregar dotenv para cargar variables de entorno.

## Configuración de Supabase
1. Regístrate en Supabase y crea un proyecto para obtener SUPABASE_URL y SUPABASE_ANON_KEY.
2. Agrega estas credenciales a tu archivo `.env`.
3. El cliente de Supabase está inicializado en `services/supabase.js` y se puede importar en otros archivos para interactuar con la base de datos (e.g., supabase.from('tabla').select()).
4. Asegúrate de no exponer las claves en el código fuente.

## Cómo levantar el backend
1. Navega a la carpeta backend: `cd backend`
2. Instala dependencias: `npm install`
3. Inicia el servidor en modo desarrollo: `npm run dev`
4. El servidor corre en http://localhost:3000 (o el puerto configurado).