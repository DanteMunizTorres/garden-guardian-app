# Garden Guardian App 🌱

Aplicación móvil en React Native para la gestión y control del sistema de riego inteligente **Garden Guardian**. Permite configurar dispositivos ESP32 vía BLE, gestionar zonas de riego, y programar automatizaciones.

## 📱 Estado del Proyecto

🚧 **Fase de Desarrollo de Interfaz (UI/UX)**

Actualmente, la aplicación cuenta con la estructura de navegación completa, todas las pantallas de usuario implementadas y formularios con validación. La lógica de negocio utiliza datos simulados (mocks) para demostración de flujos.

**Funcionalidades Implementadas (Frontend):**
- ✅ Navegación completa (Stack Navigator).
- ✅ Sistema de diseño y tema centralizado.
- ✅ Pantallas de Onboarding y Configuración WiFi.
- ✅ Dashboard de Zonas y Detalles.
- ✅ Formularios complejos con validación (Zod + React Hook Form).
- ✅ Componentes reutilizables.

**Pendiente de Implementación (Backend/Integración):**
- 🔄 Integración real con librería BLE (`react-native-ble-plx`).
- 💾 Persistencia de datos (AsyncStorage/Local DB).
- 📡 Comunicación MQTT/AWS IoT (Futuro).

---

## 🛠 Tech Stack

- **Core:** React Native 0.76+ (CLI), TypeScript.
- **Navegación:** React Navigation (Stack).
- **UI/Estilos:** StyleSheet, React Native Vector Icons (pendiente configuración final de iconos).
- **Formularios:** React Hook Form, Zod (Validación).
- **Componentes:** `@react-native-community/datetimepicker`, `react-native-safe-area-context`.
- **BLE:** `react-native-ble-plx` (Instalado, pendiente lógica).

---

## 📂 Estructura del Proyecto

El código fuente se encuentra en el directorio `src/`:

```
src/
├── components/        # Componentes UI reutilizables
│   ├── Button.tsx     # Botones (Primary, Secondary, Outline, Danger)
│   ├── Card.tsx       # Contenedor tipo tarjeta para listas
│   ├── Input.tsx      # Campos de texto con etiquetas y errores
│   └── ScreenContainer.tsx # Wrapper con SafeArea y StatusBar
├── navigation/        # Configuración de rutas
│   └── index.tsx      # RootNavigator (Stack)
├── screens/           # Pantallas de la aplicación
│   ├── WelcomeScreen.tsx      # Inicio / Onboarding
│   ├── BLEScanScreen.tsx      # Escaneo de dispositivos (Mock)
│   ├── WiFiConfigScreen.tsx   # Formulario credenciales WiFi
│   ├── ZonesListScreen.tsx    # Dashboard principal (Lista de zonas)
│   ├── ZoneDetailScreen.tsx   # Detalles, control manual y lista de autos
│   ├── ZoneFormScreen.tsx     # Crear/Editar zona (Manejo dinámico de plantas)
│   └── AutomationFormScreen.tsx # Programación de horarios
├── theme/             # Configuración de estilos globales
│   └── index.ts       # Colores, tipografía, espaciado
└── types/             # Definiciones de tipos TypeScript
    └── navigation.ts  # Tipos para rutas y parámetros
```

---

## 🖥️ Pantallas y Funcionalidades

### 1. Flujo de Configuración (Onboarding)
- **WelcomeScreen:** Pantalla de bienvenida que introduce al usuario a la app.
- **BLEScanScreen:** Simula el escaneo de dispositivos Bluetooth cercanos. Filtra dispositivos "Guardian".
- **WiFiConfigScreen:** Formulario para enviar las credenciales WiFi al dispositivo ESP32. Incluye validación de PIN (4 dígitos) y simulación visual de carga (progress bar).

### 2. Gestión de Zonas (Dashboard)
- **ZonesListScreen:** Muestra todas las zonas de riego configuradas. Indica estado (activo/inactivo), humedad y tipo de zona (sector/individual).
- **ZoneDetailScreen:**
  - Muestra estado en tiempo real (simulado).
  - Botón para **Control Manual** (Iniciar/Detener riego).
  - Lista de plantas en la zona.
  - Lista de automatizaciones activas.
- **ZoneFormScreen:** Formulario dinámico que permite:
  - Editar nombre de zona.
  - Agregar/Eliminar plantas dinámicamente.
  - Configurar pines de hardware (Sensor/Salida).

### 3. Automatizaciones
- **AutomationFormScreen:** Permite crear reglas de riego automático.
  - Selector de día de la semana.
  - Selectores de hora nativos (Android/iOS) para inicio y fin.
  - Validación lógica (Hora fin > Hora inicio).

---

## 🚀 Guía para Desarrolladores

### Prerrequisitos
- Node.js >= 18
- JDK 17
- Android Studio / Xcode

### Instalación

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   npm install
   ```

2. **Ejecutar en Android:**
   ```bash
   npm run android
   ```

3. **Ejecutar en iOS:**
   ```bash
   cd ios && pod install && cd ..
   npm run ios
   ```

### Notas de Implementación

- **Estilos:** Se utiliza un objeto `theme` en `src/theme/index.ts`. Utilizar siempre `theme.colors`, `theme.spacing`, etc., en lugar de valores hardcodeados.
- **Navegación:** Todas las pantallas deben registrarse en `RootStackParamList` (`src/types/navigation.ts`) para mantener el tipado estricto.
- **Formularios:** Usar `useForm` de `react-hook-form` combinado con esquemas `zod` para cualquier entrada de datos del usuario.

---

## 📝 Próximos Pasos (Roadmap)

1. **Servicio BLE:** Implementar la clase `BLEService` para manejar la conexión real con el ESP32.
2. **Persistencia:** Configurar `AsyncStorage` o SQLite para guardar las zonas y configuraciones localmente.
3. **Estado Global:** Evaluar el uso de Context API o Zustand si la complejidad del estado crece (actualmente manejado localmente o pasado por params).

