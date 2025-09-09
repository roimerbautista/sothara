# 🌍 TEMPO Air Quality Monitor

Aplicación web para pronosticar la calidad del aire en América del Norte integrando datos en **tiempo real** de la misión **NASA TEMPO**.

El objetivo es **notificar a los usuarios sobre condiciones de mala calidad del aire** y **apoyar decisiones de salud pública** mediante pronósticos confiables y visualizaciones interactivas.

---

## 🚀 Características principales

* 📡 **Integración en tiempo real** con la API oficial de **NASA TEMPO**.
* 📊 **Visualización interactiva** mediante gráficas y mapas dinámicos.
* ⚡ **Pronósticos de corto plazo** de la calidad del aire.
* 🔔 **Notificaciones** de alerta ante niveles peligrosos de contaminación.
* ☁️ **Escalabilidad local/cloud**, lista para despliegue en la nube.

---

## 🗂️ Estructura de carpetas

```
sothara/
├── backend/                 # Servidor Node.js con Express para APIs
│   ├── package.json
│   ├── server.js
│   └── .env
├── frontend/                # Aplicación React con Vite
│   ├── public/              # Archivos públicos
│   ├── src/                 # Código fuente del frontend
│   │   ├── api/             # Conexiones externas
│   │   ├── assets/          # Estilos e íconos
│   │   ├── components/      # Componentes reutilizables
│   │   ├── data/            # Datos estáticos
│   │   ├── hooks/           # Custom hooks
│   │   ├── pages/           # Páginas principales
│   │   ├── services/        # Procesamiento y predicción
│   │   ├── store/           # Estado global
│   │   ├── types/           # Tipados
│   │   ├── utils/           # Funciones helper
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env
├── package.json             # Scripts raíz para iniciar backend y frontend
├── .gitignore
└── README.md
```

## ⚙️ Instalación

1. **Clonar el repositorio**

```bash
git clone https://github.com/roimerbautista/sothara.git
cd sothara
```

2. **Instalar dependencias**

```bash
npm run install:all
```

3. **Configurar variables de entorno**

- En `backend/.env`:
  - PORT: Puerto del servidor backend (usado en `backend/server.js` para app.listen).
  - TEMPO_API_KEY: Clave API para NASA TEMPO (usada en `backend/server.js` para llamadas API).

- En `frontend/.env`:
  - VITE_API_URL: URL base para el backend (usada en `frontend/src/App.tsx` para fetch).
  - VITE_TEMPO_API_KEY: Clave API (referenciada en `frontend/src/App.tsx`, aunque principalmente usada en backend).
  - VITE_APP_TITLE: Título de la aplicación (usado en `frontend/src/App.tsx` para <h1>).
  - VITE_PORT: Puerto del frontend (configurado en vite.config.ts si es necesario).

## 🖥️ Uso

1. **Iniciar el backend**

```bash
npm run start:backend
```

2. **Iniciar el frontend**

```bash
npm run start:frontend
```

* 🌐 Abre en tu navegador: [http://localhost:5173](http://localhost:5173)
* **Dashboard** → muestra datos en tiempo real (mapa + gráficas).
* **Alerts** → notificaciones de contaminación.

---

## 📡 API utilizada

* [NASA TEMPO](https://tempo.si.edu/) – emisiones troposféricas en tiempo real.

> ⚠️ Se requiere una **API Key de la NASA** para acceder a los datos.

---

## 🧪 Tests

Ejecutar pruebas unitarias e integración:

```bash
npm run test
```

---

## 📌 Próximos pasos

* ✅ Integrar **React Router v7** para navegación entre páginas.
* ✅ Implementar sistema de alertas personalizadas.
* ✅ Añadir notificaciones push en móviles.
* ✅ Optimizar pronósticos con **Machine Learning**.
* ✅ Despliegue en la nube (AWS/GCP/Azure).

---

## 👨‍💻 Autor

Proyecto desarrollado por **Juan Roimer Bautista Huingo**
📧 Contacto: *\[tu-email]*

---

👉 ¿Quieres que te deje también un **ejemplo de llamada a la API TEMPO (NASA)** en `src/api/tempo.ts` para que tu README incluya una guía de uso rápida?
