# 🛰️ AeroSense

**Pronóstico de Calidad del Aire usando Datos TEMPO de NASA**

[![NASA Space Apps Challenge 2025](https://img.shields.io/badge/NASA%20Space%20Apps-2025-blue.svg)](https://www.spaceappschallenge.org/)
[![Challenge](https://img.shields.io/badge/Challenge-From%20EarthData%20to%20Action-green.svg)](https://www.spaceappschallenge.org/2025/challenges/from-earthdata-to-action-cloud-computing-with-earth-observation-data-for-predicting-cleaner-safer-skies/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🌍 Descripción del Proyecto

AeroSense es una aplicación web innovadora que integra datos satelitales TEMPO de NASA con mediciones terrestres y datos meteorológicos para proporcionar pronósticos precisos de calidad del aire y alertas de salud pública en tiempo real.

### 🎯 Desafío NASA Space Apps 2025
**"From EarthData to Action: Cloud Computing with Earth Observation Data for Predicting Cleaner, Safer Skies"**

La misión TEMPO de NASA está revolucionando el monitoreo de calidad del aire en América del Norte. AeroSense aprovecha estos datos para crear una herramienta accesible que ayuda a las comunidades a tomar decisiones informadas sobre su salud y actividades al aire libre.

## ✨ Características Principales

### 🛰️ Integración de Datos Múltiples
- **Datos TEMPO**: Mediciones satelitales horarias de NO₂, O₃, HCHO, SO₂
- **Estaciones Terrestres**: Validación con datos de OpenAQ y redes Pandora
- **Datos Meteorológicos**: Análisis de impacto climático en calidad del aire

### 📊 Visualizaciones Avanzadas
- Dashboard interactivo en tiempo real
- Gráficos de tendencias temporales
- Mapas de calidad del aire por zonas
- Análisis comparativo de contaminantes

### 🚨 Sistema de Alertas Inteligente
- Notificaciones personalizadas por grupos vulnerables
- Alertas de salud basadas en condiciones locales
- Recomendaciones específicas por actividad

### 🏥 Análisis de Impacto en Salud
- Evaluación de riesgos por grupos poblacionales
- Recomendaciones para grupos sensibles
- Información de emergencia y contactos

## 🏗️ Arquitectura del Sistema

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │  Fuentes Datos  │
│   (React/TS)    │◄──►│   (Node.js)     │◄──►│                 │
│                 │    │                 │    │ • NASA TEMPO    │
│ • Dashboard     │    │ • APIs REST     │    │ • OpenAQ        │
│ • Visualizaciones│    │ • Integración   │    │ • Weather APIs  │
│ • Alertas       │    │ • ML Forecasts  │    │ • Pandora       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- npm o yarn
- Git

### Instalación Rápida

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
