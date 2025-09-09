# Frontend de Sothara Air Quality Monitor

Esta es la aplicación frontend construida con React y Vite para visualizar datos de calidad del aire de NASA TEMPO.

## Estructura de carpetas

```
frontend/
├── public/              # Archivos públicos estáticos que se sirven directamente, como imágenes o favicon.
├── src/                 # Código fuente principal de la aplicación.
│   ├── assets/          # Recursos estáticos como imágenes, iconos o fuentes que se importan en el código.
│   ├── components/      # Componentes reutilizables de UI, como botones, tarjetas o modales.
│   ├── pages/           # Componentes que representan páginas completas de la app, como Home o Dashboard.
│   ├── services/        # Servicios para manejar llamadas API, lógica de negocio o integraciones externas.
│   ├── App.tsx          # Componente principal de la aplicación.
│   ├── index.css        # Estilos globales.
│   ├── main.tsx         # Punto de entrada para renderizar la app.
│   └── vite-env.d.ts    # Definiciones de tipos para Vite.
├── .env.example         # Ejemplo de variables de entorno para configuración.
├── eslint.config.js     # Configuración de ESLint para linting.
├── index.html           # Plantilla HTML principal.
├── package.json         # Dependencias y scripts del proyecto.
├── tailwind.config.js   # Configuración de Tailwind CSS.
├── tsconfig.app.json    # Configuración de TypeScript para la app.
├── tsconfig.json        # Configuración principal de TypeScript.
├── tsconfig.node.json   # Configuración de TypeScript para Node.
└── vite.config.ts       # Configuración de Vite.
```

### Carpetas adicionales sugeridas
- `hooks/`: Para custom hooks de React, como useFetch o useAuth.
- `contexts/`: Para proveedores de contexto, como ThemeContext o AuthContext.
- `utils/`: Para funciones utilitarias, como formateadores de fecha o helpers de API.
- `types/`: Para definiciones de tipos compartidos.

## Configuraciones necesarias
- **.env**: Copia `.env.example` a `.env` y configura variables como VITE_API_URL (URL del backend) y VITE_APP_TITLE (título de la app). Estas se cargan con import.meta.env.
- **Dependencias**: Instala con `npm install`. Incluye React, Vite, Tailwind CSS, etc. Actualiza con `npm update`.
- **TypeScript y ESLint**: Configurados en tsconfig*.json y eslint.config.js para tipado y linting.
- **Tailwind CSS**: Configurado en tailwind.config.js para estilos.

## Cómo levantar el frontend
1. Navega a la carpeta frontend: `cd frontend`
2. Instala dependencias: `npm install`
3. Inicia el servidor de desarrollo: `npm run dev`
4. Abre http://localhost:5173 en el navegador.

Para producción: `npm run build` genera la carpeta dist.