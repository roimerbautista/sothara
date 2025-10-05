// --- VISTAS DEL WIZARD (Creación de Alerta) ---

import React, { useState } from "react";
import {
  LocateFixed,
  Shield,
  Sun,
  Heart,
  AlertTriangle,
  CalendarDays,
  ArrowLeft,
  Check,
  Zap,
  MapPin
} from "lucide-react";

// --- TIPOS ---

interface AlertConfig {
  location: string;
  aqiLevel: string;
  days: string[];
}

// --- CONSTANTES DE PASOS ---
const STEP_LOCATION = 1;
const STEP_AQI = 2;
const STEP_DAYS = 3;

const getStepClass = (currentStep: number, step: number) => {
  if (currentStep > step) return "bg-green-500 text-white";
  if (currentStep === step)
    return "bg-blue-600 text-white ring-4 ring-blue-300/50";
  return "bg-gray-600 text-gray-400";
};

const StepIndicator = ({
  step,
  currentStep,
}: {
  step: number;
  currentStep: number;
}) => (
  <div
    className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${getStepClass(
      currentStep,
      step
    )}`}
  >
    {currentStep > step ? <Check className="h-5 w-5" /> : step}
  </div>
);

export const AlertCreationWizard = ({
  onAlertCreated,
}: {
  onAlertCreated: (alert: {
    id: number;
    type: string;
    severity: string;
    title: string;
    message: string;
    location: string;
    timestamp: string;
    isActive: boolean;
    affectedPopulation: number | null;
    recommendations: string[];
    customConfig?: {
      aqiLevel: string;
      days: string[];
    };
  }) => void;
}) => {
  const [step, setStep] = useState(STEP_LOCATION);

  
  const [newAlertConfig, setNewAlertConfig] = useState<AlertConfig>({
    location: "",
    aqiLevel: "",
    days: [],
  });

  const handleNext = () => {
    if (step < STEP_DAYS) setStep(step + 1);
};
  const handleBack = () => {
    if (step > STEP_LOCATION) setStep(step - 1);
  };

  const handleCreateAlert = () => {
    const newId = Date.now(); // ID único
    const newCustomAlert = {
      id: newId,
      type: "custom",
      severity:
        newAlertConfig.aqiLevel === "muy-insalubre"
          ? "high"
          : newAlertConfig.aqiLevel === "insalubre"
          ? "high"
          : "medium",
      title: `Alerta Personalizada: ${newAlertConfig.location}`,
      message: `Protegiendo contra niveles ${newAlertConfig.aqiLevel} o peores.`,
      location: newAlertConfig.location,
      timestamp: new Date().toISOString(),
      isActive: true,
      affectedPopulation: null,
      recommendations: [],
      customConfig: newAlertConfig,
    };
    onAlertCreated(newCustomAlert);
    setStep(STEP_LOCATION);
    setNewAlertConfig({ location: "", aqiLevel: "", days: [] });
  };

  // --- Render de los pasos ---
  const renderStepContent = () => {
    switch (step) {
      case STEP_LOCATION:
        return (
          <>
            <div className="flex flex-col items-center space-y-4">
              <LocateFixed className="h-16 w-16 text-blue-400 p-3 bg-[#2c2c2e] rounded-full" />
              <h3 className="text-xl font-bold text-white">
                Paso 1: ¿Dónde estás?
              </h3>
              <p className="text-gray-400 text-center">
                Dinos tu ubicación para monitorear el aire ahí.
              </p>
            </div>

            <div className="mt-6">
              <input
                type="text"
                placeholder="Escribe tu ciudad o código postal..."
                value={newAlertConfig.location}
                onChange={(e) =>
                  setNewAlertConfig({
                    ...newAlertConfig,
                    location: e.target.value,
                  })
                }
                className="w-full p-3 bg-[#2c2c2e] border border-gray-800 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div className="flex justify-end mt-8">
              <button
                onClick={handleNext}
                disabled={!newAlertConfig.location}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:bg-gray-600 disabled:text-gray-400 transition-colors flex items-center space-x-2"
              >
                <span>Continuar</span>
                <ArrowLeft className="h-4 w-4 transform rotate-180" />
              </button>
            </div>
          </>
        );

      case STEP_AQI:
        { const aqiOptions = [
          {
            value: "moderado",
            label: "Cuando el aire sea moderado",
            description:
              "Te avisamos cuando personas sensibles deban tener cuidado",
            icon: <Sun className="h-5 w-5 text-yellow-400" />,
          },
          {
            value: "insalubre",
            label: "Cuando sea insalubre",
            description:
              "Perfecto para la mayoría de personas. Te protegemos cuando sea necesario.",
            icon: <Heart className="h-5 w-5 text-orange-400" />,
          },
          {
            value: "muy-insalubre",
            label: "Cuando sea muy insalubre",
            description: "Solo para situaciones realmente peligrosas",
            icon: <AlertTriangle className="h-5 w-5 text-red-400" />,
          },
        ];

        return (
          <>
            <div className="flex flex-col items-center space-y-4">
              <Shield className="h-16 w-16 text-orange-400 p-3 bg-[#2c2c2e] rounded-full" />
              <h3 className="text-xl font-bold text-white">
                Paso 2: ¿Cuándo alertarte?
              </h3>
              <p className="text-gray-400 text-center">
                Elige cuándo quieres que te avisemos.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {aqiOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() =>
                    setNewAlertConfig({
                      ...newAlertConfig,
                      aqiLevel: option.value,
                    })
                  }
                  className={`w-full text-left p-4 rounded-xl transition-all duration-200 border-2 ${
                    newAlertConfig.aqiLevel === option.value
                      ? "bg-blue-600/30 border-blue-500 shadow-lg"
                      : "bg-[#2c2c2e] border-gray-800 hover:border-blue-600"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {option.icon}
                    <div>
                      <p className="font-semibold text-white">{option.label}</p>
                      <p className="text-xs text-gray-400">
                        {option.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-between mt-8">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-800 text-gray-300 rounded-xl font-semibold hover:bg-[#2c2c2e] transition-colors flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Atrás</span>
              </button>
              <button
                onClick={handleNext}
                disabled={!newAlertConfig.aqiLevel}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:bg-gray-600 disabled:text-gray-400 transition-colors flex items-center space-x-2"
              >
                <span>Continuar</span>
                <ArrowLeft className="h-4 w-4 transform rotate-180" />
              </button>
            </div>
          </>
        ); }

      case STEP_DAYS:
        { const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

        const toggleDay = (day: string) => {
          setNewAlertConfig((prev) => ({
            ...prev,
            days: prev.days.includes(day)
              ? prev.days.filter((d) => d !== day)
              : [...prev.days, day].sort(
                  (a, b) => days.indexOf(a) - days.indexOf(b)
                ),
          }));
        };

        const toggleAllDays = () => {
          if (newAlertConfig.days.length === days.length) {
            setNewAlertConfig((prev) => ({ ...prev, days: [] }));
          } else {
            setNewAlertConfig((prev) => ({ ...prev, days: days }));
          }
        };

        const allDaysChecked = newAlertConfig.days.length === days.length;

        return (
          <>
            <div className="flex flex-col items-center space-y-4">
              <CalendarDays className="h-16 w-16 text-green-400 p-3 bg-[#2c2c2e] rounded-full" />
              <h3 className="text-xl font-bold text-white">Paso 3: ¿Qué días?</h3>
              <p className="text-gray-400 text-center">
                Selecciona los días que quieres recibir alertas.
              </p>
            </div>

            <div className="mt-6">
              <div className="grid grid-cols-4 gap-3">
                {days.map((day) => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`py-3 rounded-xl font-medium transition-all ${
                      newAlertConfig.days.includes(day)
                        ? "bg-green-600 text-white shadow-lg"
                        : "bg-[#2c2c2e] text-gray-300 hover:bg-gray-700"
                    }`}
                  >
                    {day}
                  </button>
                ))}
                <div className="col-span-4">
                  <label className="flex items-center space-x-3 p-3 mt-2 bg-[#2c2c2e] rounded-xl cursor-pointer hover:bg-gray-700 transition-colors">
                    <input
                      type="checkbox"
                      checked={allDaysChecked}
                      onChange={toggleAllDays}
                      className="form-checkbox h-5 w-5 text-green-500 rounded border-gray-800 bg-[#2c2c2e]"
                    />
                    <span className="text-white font-medium">
                      Todos los días
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-colors flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Atrás</span>
              </button>
              <button
                onClick={handleCreateAlert}
                disabled={newAlertConfig.days.length === 0}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-xl font-bold shadow-lg hover:from-blue-700 hover:to-cyan-600 disabled:from-gray-600 disabled:to-gray-500 transition-colors flex items-center space-x-2"
              >
                <Zap className="h-4 w-4" />
                <span>¡Crear Alerta!</span>
              </button>
            </div>
          </>
        ); }

      default:
        return null;
    }
  };

  // --- RENDER PRINCIPAL ---
  return (
    <div className="flex flex-col">
      <div className="mb-6">
        <div className="flex items-center justify-center space-x-4">
          <StepIndicator step={1} currentStep={step} />
          <div
            className={`h-1 flex-1 transition-colors duration-300 ${
              step > 1 ? "bg-green-500" : "bg-gray-600"
            }`}
          ></div>
          <StepIndicator step={2} currentStep={step} />
          <div
            className={`h-1 flex-1 transition-colors duration-300 ${
              step > 2 ? "bg-green-500" : "bg-gray-600"
            }`}
          ></div>
          <StepIndicator step={3} currentStep={step} />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between">
        {renderStepContent()}
      </div>
    </div>
  );
};

// --- PÁGINA CONTENEDORA ---
const AlertsPage: React.FC = () => {
  const [activeAlerts, setActiveAlerts] = useState([
    {
      id: 1,
      location: "Cajamarca, Perú",
      enabled: true,
      level: "insalubre",
      days: ["Lun", "Mar", "Mié", "Jue", "Vie"],
      status: "Protegiendo",
    },
  ]);
  const handleAlertCreated = (alert: {
    id: number;
    type: string;
    severity: string;
    title: string;
    message: string;
    location: string;
    timestamp: string;
    isActive: boolean;
    affectedPopulation: number | null;
    recommendations: string[];
    customConfig?: { aqiLevel: string; days: string[] };
  }) => {
    // Agregar la alerta creada al apartado "Tus Alertas Activas"
    const levelFromConfig = alert.customConfig?.aqiLevel;
    const levelFallback = alert.severity === "high" ? "insalubre" : "moderado";
    const daysFromConfig = alert.customConfig?.days;
    const defaultDays = ["Lun", "Mar", "Mié", "Jue", "Vie"];

    setActiveAlerts((prev) => [
      ...prev,
      {
        id: alert.id,
        location: alert.location,
        enabled: true,
        level: levelFromConfig || levelFallback,
        days: daysFromConfig && daysFromConfig.length > 0 ? daysFromConfig : defaultDays,
        status: "Protegiendo",
      },
    ]);
  };

  return (
    <div className="p-4 space-y-4 bg-[#0c0c0e] min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Alertas Personalizadas</h1>
        <p className="text-xs text-gray-400 font-light">Te cuidamos enviando alertas cuando el aire no esté bueno</p>
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Crear Nueva Alerta */}
        <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
          <div className="flex items-center space-x-2 mb-1">
            <Zap className="h-5 w-5 text-yellow-400" />
            <h3 className="text-sm font-semibold text-white">Crear Nueva Alerta</h3>
          </div>
          <p className="text-xs text-gray-400 mb-4">Solo 3 pasos para protegerte</p>
          <AlertCreationWizard onAlertCreated={handleAlertCreated} />
        </div>

        {/* Tus Alertas Activas */}
        <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
          <div className="flex items-center space-x-2 mb-1">
            <Shield className="h-5 w-5 text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Tus Alertas Activas</h3>
          </div>
          <p className="text-xs text-gray-400 mb-4">Estamos cuidando estos lugares para ti</p>

          {activeAlerts.map((al) => (
            <div key={al.id} className="p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-blue-400" />
                  <span className="text-sm font-medium text-white">{al.location}</span>
                </div>
                <button
                  onClick={() =>
                    setActiveAlerts((prev) => prev.map((it) => (it.id === al.id ? { ...it, enabled: !it.enabled } : it)))
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    al.enabled ? "bg-green-600" : "bg-gray-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      al.enabled ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="space-y-2 text-xs text-gray-400 mb-3">
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-orange-400" />
                  <span>Cuando sea {al.level}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CalendarDays className="h-4 w-4 text-purple-400" />
                  <span>{al.days.join(", ")}</span>
                </div>
              </div>

              <div className="bg-green-900/30 text-green-400 px-4 py-2 rounded-full text-xs font-medium inline-flex items-center space-x-2">
                <Check className="h-4 w-4" />
                <span>{al.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ¿Cómo te protegemos? */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <div className="flex items-center space-x-2 mb-4">
          <Sun className="h-5 w-5 text-yellow-400" />
          <h3 className="text-sm font-semibold text-white">¿Cómo te protegemos?</h3>
        </div>

        {/* Diseño horizontal en 3 columnas (stack en mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start space-x-3 p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
            <Heart className="h-5 w-5 text-green-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">Cuidado constante</p>
              <p className="text-xs text-gray-400">Monitoreamos el aire 24/7</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
            <AlertTriangle className="h-5 w-5 text-orange-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">Alertas oportunas</p>
              <p className="text-xs text-gray-400">Te avisamos antes de que empeore</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
            <Shield className="h-5 w-5 text-purple-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">Consejos útiles</p>
              <p className="text-xs text-gray-400">Te decimos qué hacer para protegerte</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;