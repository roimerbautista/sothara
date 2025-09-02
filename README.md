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
│── public/                  # Archivos públicos (favicon, íconos, assets)
│── src/                     
│   ├── api/                 # Conexiones externas (NASA TEMPO)
│   ├── assets/              # Estilos e íconos
│   ├── components/          # Componentes reutilizables (UI, gráficas)
│   ├── data/                # Datos estáticos (umbrales AQI, ciudades)
│   ├── hooks/               # Custom hooks (ej: useTheme, useAirQuality)
│   ├── pages/               # Páginas principales (Home, Dashboard, Alerts)
│   ├── services/            # Procesamiento, predicción, notificaciones
│   ├── store/               # Estado global (Redux/Zustand/Recoil)
│   ├── types/               # Tipados de TypeScript
│   ├── utils/               # Funciones helper
│   ├── App.tsx              # App principal
│   └── main.tsx             # Punto de entrada con Vite
│── tests/                   # Tests unitarios e integración
│── index.html
│── package.json
│── tsconfig.json
│── vite.config.ts
│── .env                     # Variables de entorno
│── .gitignore
```

---

## ⚙️ Instalación

1. **Clonar el repositorio**

```bash
git clone https://github.com/roimerbautista/sothara.git
cd sothara
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno (`.env`)**

```env
VITE_TEMPO_API_KEY=tu_api_key_nasa_tempo
```

4. **Ejecutar en desarrollo**

```bash
npm run dev
```

---

## 🖥️ Uso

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
