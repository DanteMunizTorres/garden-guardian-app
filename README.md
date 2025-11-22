# Prompt para Desarrollo de Aplicación React Native CLI - Garden Guardian

## Contexto del Proyecto

Garden Guardian es un sistema de riego automático inteligente que consiste en:
- **Backend/Firmware:** ESP32 con MicroPython que controla zonas de riego físicas
- **Frontend:** Aplicación móvil React Native para configuración y control remoto

El sistema permite gestionar múltiples zonas de riego (individuales o sectores con múltiples plantas), programar automatizaciones por tiempo, y controlar el sistema de forma remota.

---

## Arquitectura del Sistema ESP32

### Componentes Principales

1. **WateringZone** (antes Maceta)
   - Representa una zona de riego que puede ser individual (una planta) o sector (múltiples plantas)
   - Atributos principales:
     - `id`: Identificador único (string)
     - `name`: Nombre descriptivo de la zona
     - `plants`: Lista de nombres de plantas (string[] o string)
     - `pin_sensor_number`: Pin del sensor ADC (int)
     - `pin_output_number`: Pin de control de riego (int)
     - `state`: Estado actual del riego (boolean)
     - `soil_moisture`: Valor de humedad del suelo (int | null)
     - `automations`: Lista de automatizaciones programadas

2. **Automation**
   - Define períodos de riego programados
   - Atributos:
     - `start_time`: Tupla (HH, MM, SS, D) - hora de inicio
     - `end_time`: Tupla (HH, MM, SS, D) - hora de fin
     - `weekday`: Día de la semana (0-6, donde 0=Lunes)

3. **GuardianStateManager**
   - Gestiona el estado global del sistema
   - Almacena todas las zonas en `pots` (dict)
   - Maneja credenciales WiFi (`ssid`, `password`)
   - Estado de conexión (`network_is_connected`, `time_is_configured`)

### Comunicación

#### Bluetooth Low Energy (BLE) - Configuración WiFi
- **Servicio:** Nordic UART Service (NUS)
- **UUIDs:**
  - Service: `6E400001-B5A3-F393-E0A9-E50E24DCCA9E`
  - RX (Write): `6E400002-B5A3-F393-E50E24DCCA9E`
  - TX (Notify): `6E400003-B5A3-F393-E50E24DCCA9E`
- **Nombre del dispositivo:** "Guardian"
- **PIN de seguridad:** "1234" (configurable)

**Protocolo de Fragmentación de Mensajes:**

Debido a limitaciones de tamaño en BLE, los mensajes se envían fragmentados. Formato:

T-N/TOTAL-DATA


Donde:
- `T` = Tipo de dato: `P` (PIN), `W` (Password/WiFi), `S` (SSID)
- `N` = Número de chunk actual (1-indexed)
- `TOTAL` = Total de chunks para este tipo
- `DATA` = Datos del chunk

**Ejemplo:**
- PIN "1234" en 1 chunk: `P-1/1-1234`
- SSID "MiRedWiFi" en 2 chunks: `S-1/2-MiRed` y `S-2/2-WiFi`
- Password "MiPassword123" en 3 chunks: `W-1/3-MiPa`, `W-2/3-sswo`, `W-3/3-rd123`

**Flujo de Configuración WiFi:**
1. App escanea y encuentra dispositivo "Guardian"
2. App se conecta vía BLE
3. App envía chunks de PIN, SSID y Password en formato hex
4. ESP32 recibe y ensambla chunks
5. ESP32 valida PIN
6. Si válido, configura WiFi y envía confirmación
7. ESP32 se reinicia y conecta a WiFi

**Formato de Envío:**
- Los mensajes deben codificarse en hexadecimal antes de enviar
- El ESP32 espera recibir: `bytes.fromhex(data).decode('utf-8')`
- Respuestas del ESP32 llegan por característica TX (notify)

#### WiFi / MQTT / AWS IoT Core (Pendiente de Definir)
- **Estado:** Aún no implementado completamente
- **Opciones:**
  - Servidor MQTT propio (Mosquitto)
  - AWS IoT Core
- **Topics propuestos:**
  - `device/{device_id}/commands` - Comandos desde app
  - `device/{device_id}/status` - Estado del dispositivo
  - `device/{device_id}/sensors` - Datos de sensores

---

## Requerimientos de la Aplicación

### Funcionalidades Principales

#### 1. Configuración Inicial WiFi (Prioridad Alta) ⭐
**Flujo completo:**
- Pantalla de bienvenida/onboarding
- Escaneo de dispositivos BLE cercanos
- Lista de dispositivos "Guardian" disponibles
- Selección de dispositivo
- Formulario de configuración WiFi:
  - Campo PIN (4 dígitos, default: "1234")
  - Campo SSID (nombre de red WiFi)
  - Campo Password (contraseña WiFi)
  - Botón "Configurar"
- Progreso de envío de chunks
- Confirmación de éxito/error
- Manejo de errores (PIN incorrecto, timeout, desconexión)

**Detalles técnicos:**
- Dividir SSID y Password en chunks de máximo 20 caracteres
- Enviar chunks secuencialmente con delay apropiado
- Mostrar progreso visual del envío
- Manejar reconexión si se pierde la conexión BLE

#### 2. Gestión de Zonas de Riego
- **Lista de zonas:**
  - Mostrar todas las zonas configuradas
  - Indicar si es individual o sector
  - Mostrar estado actual (riego activo/inactivo)
  - Mostrar plantas asociadas
  - Mostrar humedad del suelo (si disponible)

- **Crear/Editar zona:**
  - Formulario con campos:
    - Nombre de la zona
    - Lista de plantas (puede agregar/eliminar)
    - Pin sensor (opcional)
    - Pin salida
    - Zone ID (opcional, se genera automáticamente)
  - Validaciones:
    - Nombre requerido
    - Al menos una planta
    - Pines válidos

- **Eliminar zona:**
  - Confirmación antes de eliminar

#### 3. Gestión de Automatizaciones
- **Lista de automatizaciones por zona:**
  - Mostrar todas las automatizaciones de una zona
  - Indicar horario y día de la semana
  - Estado (activa/inactiva)

- **Crear/Editar automatización:**
  - Formulario con:
    - Hora de inicio (HH:MM:SS)
    - Hora de fin (HH:MM:SS)
    - Día de la semana (selector múltiple o individual)
  - Validaciones:
    - Hora fin > hora inicio
    - Al menos un día seleccionado

- **Eliminar automatización:**
  - Confirmación antes de eliminar

#### 4. Control Manual de Riego
- Botones de inicio/parada de riego por zona
- Feedback visual del estado
- Confirmación de acciones

#### 5. Monitoreo en Tiempo Real (Futuro)
- Dashboard con estado de todas las zonas
- Gráficos de humedad del suelo (si hay sensores)
- Historial de riegos
- Notificaciones de eventos

---

## Stack Tecnológico

### Dependencias Base (Actualizar a versiones recientes)

{
  "dependencies": {
    "@react-native-async-storage/async-storage": "^2.1.0",
    "axios": "^1.7.3",
    "buffer": "^6.0.3",
    "react": "18.3.1",
    "react-native": "0.76.0",
    "react-native-ble-plx": "^3.2.1",
    "@react-navigation/native": "^6.1.18",
    "@react-navigation/stack": "^6.3.29",
    "@react-navigation/bottom-tabs": "^6.6.1",
    "react-native-gesture-handler": "^2.16.2",
    "react-native-reanimated": "^3.10.1",
    "react-native-safe-area-context": "^4.10.1",
    "react-native-screens": "^3.31.1",
    "@react-native-community/datetimepicker": "^8.0.1",
    "react-native-vector-icons": "^10.0.3",
    "react-hook-form": "^7.52.0",
    "zod": "^3.23.8",
    "@hookform/resolvers": "^3.9.0"
  }
}### Estructura de Carpetas Propuesta

Estructura de Carpetas Propuesta


---

## Especificaciones Técnicas Detalladas

### Servicio BLE

**Implementación del Protocolo de Fragmentación:**

// utils/bleProtocol.ts

export const BLE_CHUNK_SIZE = 20; // Máximo caracteres por chunk

export interface ChunkData {
  type: 'P' | 'W' | 'S'; // PIN, WiFi Password, SSID
  chunkNumber: number;
  totalChunks: number;
  data: string;
}

export function createChunks(data: string, type: 'P' | 'W' | 'S'): ChunkData[] {
  const chunks: ChunkData[] = [];
  const totalChunks = Math.ceil(data.length / BLE_CHUNK_SIZE);
  
  for (let i = 0; i < totalChunks; i++) {
    const start = i * BLE_CHUNK_SIZE;
    const end = Math.min(start + BLE_CHUNK_SIZE, data.length);
    const chunkData = data.substring(start, end);
    
    chunks.push({
      type,
      chunkNumber: i + 1,
      totalChunks,
      data: chunkData
    });
  }
  
  return chunks;
}

export function formatChunk(chunk: ChunkData): string {
  return `${chunk.type}-${chunk.chunkNumber}/${chunk.totalChunks}-${chunk.data}`;
}

export function encodeForBLE(message: string): string {
  // Convertir a hex para envío
  return Buffer.from(message, 'utf-8').toString('hex');
}**Servicio BLE Principal:**
ript
// services/ble/BLEService.ts

import { BleManager, Device, Characteristic } from 'react-native-ble-plx';

export const BLE_SERVICE_UUID = '6E400001-B5A3-F393-E0A9-E50E24DCCA9E';
export const BLE_RX_UUID = '6E400002-B5A3-F393-E0A9-E50E24DCCA9E';
export const BLE_TX_UUID = '6E400003-B5A3-F393-E0A9-E50E24DCCA9E';
export const DEVICE_NAME = 'Guardian';

class BLEService {
  private manager: BleManager;
  private device: Device | null = null;
  
  constructor() {
    this.manager = new BleManager();
  }
  
  async scanForDevices(): Promise<Device[]> {
    // Implementar escaneo
  }
  
  async connectToDevice(deviceId: string): Promise<void> {
    // Implementar conexión
  }
  
  async sendChunk(chunk: string): Promise<void> {
    // Implementar envío de chunk
  }
  
  async configureWiFi(pin: string, ssid: string, password: string): Promise<boolean> {
    // Implementar flujo completo de configuración WiFi
  }
  
  subscribeToNotifications(callback: (data: string) => void): void {
    // Implementar suscripción a notificaciones
  }
}### Tipos TypeScript
ipt
// types/WateringZone.ts

export interface WateringZone {
  id: string;
  name: string;
  plants: string[];
  pin_sensor_number: number;
  pin_output_number: number;
  state: boolean;
  soil_moisture: number | null;
  automations: Automation[];
  is_individual: boolean; // len(plants) === 1
  is_sector: boolean; // len(plants) > 1
}

// types/Automation.ts

export interface Automation {
  start_time: [number, number, number, number]; // [HH, MM, SS, D]
  end_time: [number, number, number, number];
  weekday: number; // 0-6 (0=Lunes)
}### Formularios

**Validación con React Hook Form + Zod:**

// utils/validation.ts

import { z } from 'zod';

export const wifiConfigSchema = z.object({
  pin: z.string().length(4, 'PIN debe tener 4 dígitos'),
  ssid: z.string().min(1, 'SSID requerido').max(32),
  password: z.string().min(8, 'Password mínimo 8 caracteres')
});

export const zoneSchema = z.object({
  name: z.string().min(1, 'Nombre requerido'),
  plants: z.array(z.string()).min(1, 'Al menos una planta requerida'),
  pin_sensor_number: z.number().int().positive().optional(),
  pin_output_number: z.number().int().positive(),
  zone_id: z.string().optional()
});

export const automationSchema = z.object({
  start_time: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  end_time: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  weekday: z.number().int().min(0).max(6)
}).refine((data) => {
  // Validar que hora fin > hora inicio
  const [sh, sm] = [data.start_time[0], data.start_time[1]];
  const [eh, em] = [data.end_time[0], data.end_time[1]];
  return eh > sh || (eh === sh && em > sm);
}, 'Hora de fin debe ser mayor que hora de inicio');---

## Flujos de Usuario Principales

### 1. Primera Configuración (Onboarding)

Especificaciones Técnicas Detalladas
Servicio BLE
Implementación del Protocolo de Fragmentación:
### 2. Gestión de Zonas
Servicio BLE Principal:
---## Aspectos Pendientes de Definir### 1. Comunicación Remota (MQTT / AWS IoT Core)**Decisiones pendientes:**- ¿Servidor MQTT propio o AWS IoT Core?- ¿Autenticación y seguridad?- ¿Formato de mensajes JSON?- ¿Frecuencia de sincronización?**Recomendación temporal:**- Implementar interfaz abstracta para comunicación remota- Crear implementación mock para desarrollo- Dejar preparado para integración futura### 2. Persistencia de Datos- ¿Sincronización con servidor?- ¿Almacenamiento local completo?- ¿Estrategia de sincronización offline-first?### 3. Autenticación y Seguridad- ¿Login de usuario?- ¿Múltiples dispositivos por usuario?- ¿Compartir dispositivos entre usuarios?### 4. Notificaciones Push- ¿Notificaciones de eventos?- ¿Alertas de humedad baja?- ¿Recordatorios de mantenimiento?---## Consideraciones de Diseño UI/UX### Principios- **Simplicidad:** Flujos claros y directos- **Feedback visual:** Indicadores de progreso y estado- **Manejo de errores:** Mensajes claros y acciones de recuperación- **Accesibilidad:** Contraste adecuado, tamaños de texto legibles### Pantallas Clave1. **BLEScanScreen:**   - Lista de dispositivos encontrados   - Indicador de escaneo activo   - Botón de refrescar   - Estado de conexión2. **WiFiConfigScreen:**   - Formulario con validación en tiempo real   - Barra de progreso de envío   - Mensajes de éxito/error claros   - Botón de reintentar en caso de error3. **ZonesListScreen:**   - Cards con información resumida   - Filtros (individual/sector)   - Búsqueda   - Pull-to-refresh4. **ZoneFormScreen:**   - Formulario multi-paso o single-page   - Selector de plantas (con opción de agregar nuevas)   - Validación inline   - Preview de zona---## Tareas de Implementación Priorizadas### Fase 1: Configuración WiFi (MVP)1. ✅ Setup proyecto React Native CLI2. ✅ Configurar navegación básica3. ✅ Implementar servicio BLE4. ✅ Pantalla de escaneo BLE5. ✅ Pantalla de configuración WiFi6. ✅ Implementar protocolo de fragmentación7. ✅ Manejo de errores y reconexión8. ✅ Testing en dispositivo físico### Fase 2: Gestión de Zonas1. ✅ Pantalla de lista de zonas2. ✅ Pantalla de detalle de zona3. ✅ Formulario crear/editar zona4. ✅ Integración con almacenamiento local5. ✅ Validaciones y manejo de errores### Fase 3: Automatizaciones1. ✅ Lista de automatizaciones por zona2. ✅ Formulario crear/editar automatización3. ✅ Selector de día de la semana4. ✅ Selector de hora (time picker)5. ✅ Validaciones de horarios### Fase 4: Control y Monitoreo1. ✅ Control manual de riego2. ✅ Dashboard con estado general3. ✅ Actualización de estado en tiempo real (cuando esté disponible MQTT)### Fase 5: Comunicación Remota (Futuro)1. ⏳ Decidir MQTT vs AWS IoT Core2. ⏳ Implementar servicio de comunicación remota3. ⏳ Sincronización de datos4. ⏳ Notificaciones push---## Testing### Casos de Prueba Críticos1. **BLE:**   - Escaneo y descubrimiento de dispositivos   - Conexión y desconexión   - Envío de chunks pequeños y grandes   - Manejo de desconexión durante envío   - Reconexión automática2. **WiFi Config:**   - PIN correcto e incorrecto   - SSID y password de diferentes longitudes   - Timeout de conexión   - Confirmación de éxito3. **Zonas:**   - Crear zona individual y sector   - Editar zona existente   - Eliminar zona   - Validaciones de formulario4. **Automatizaciones:**   - Crear automatización válida   - Validar horarios (fin > inicio)   - Múltiples días de la semana   - Eliminar automatización---## Notas Adicionales1. **Compatibilidad:**   - El ESP32 usa `WateringZone` pero mantiene alias `Maceta` para compatibilidad   - La app debe usar `WateringZone` desde el inicio2. **Formato de Datos:**   - Los datos se serializan/deserializan en JSON   - Usar los mismos tipos que el backend para consistencia3. **Manejo de Estado:**   - Considerar Context API o Redux/Zustand para estado global   - AsyncStorage para persistencia local4. **Performance:**   - Optimizar renders en listas grandes   - Lazy loading de imágenes si se agregan   - Debounce en búsquedas5. **Internacionalización:**   - Preparar estructura para i18n (aunque inicialmente solo español)---## Entregables Esperados1. Código fuente completo y documentado2. README con instrucciones de setup y desarrollo3. Documentación de API/services4. Guía de testing5. Screenshots/videos de la app funcionando---## Contacto y Referencias- **Documentación del proyecto:** Ver carpeta `docs/`- **Código ESP32:** Ver `my_lib/classes_2.py` y `main.py`- **Protocolo BLE:** Ver `my_lib/communications_ble/bluetooth_connection.py`- **Changelog:** Ver `CHANGELOG_WATERINGZONE.md`---**Fecha de creación:** 2024**Versión del prompt:** 1.0**Estado:** Listo para implementación
Tipos TypeScript
// types/WateringZone.tsexport interface WateringZone {  id: string;  name: string;  plants: string[];  pin_sensor_number: number;  pin_output_number: number;  state: boolean;  soil_moisture: number | null;  automations: Automation[];  is_individual: boolean; // len(plants) === 1  is_sector: boolean; // len(plants) > 1}// types/Automation.tsexport interface Automation {  start_time: [number, number, number, number]; // [HH, MM, SS, D]  end_time: [number, number, number, number];  weekday: number; // 0-6 (0=Lunes)}
Formularios
Validación con React Hook Form + Zod:
// utils/validation.tsimport { z } from 'zod';export const wifiConfigSchema = z.object({  pin: z.string().length(4, 'PIN debe tener 4 dígitos'),  ssid: z.string().min(1, 'SSID requerido').max(32),  password: z.string().min(8, 'Password mínimo 8 caracteres')});export const zoneSchema = z.object({  name: z.string().min(1, 'Nombre requerido'),  plants: z.array(z.string()).min(1, 'Al menos una planta requerida'),  pin_sensor_number: z.number().int().positive().optional(),  pin_output_number: z.number().int().positive(),  zone_id: z.string().optional()});export const automationSchema = z.object({  start_time: z.tuple([z.number(), z.number(), z.number(), z.number()]),  end_time: z.tuple([z.number(), z.number(), z.number(), z.number()]),  weekday: z.number().int().min(0).max(6)}).refine((data) => {  // Validar que hora fin > hora inicio  const [sh, sm] = [data.start_time[0], data.start_time[1]];  const [eh, em] = [data.end_time[0], data.end_time[1]];  return eh > sh || (eh === sh && em > sm);}, 'Hora de fin debe ser mayor que hora de inicio');
Flujos de Usuario Principales
1. Primera Configuración (Onboarding)
1. Pantalla de Bienvenida   ↓2. Solicitar permisos BLE   ↓3. Escanear dispositivos "Guardian"   ↓4. Seleccionar dispositivo   ↓5. Conectar vía BLE   ↓6. Formulario WiFi Config   - Ingresar PIN   - Ingresar SSID   - Ingresar Password   ↓7. Enviar configuración (con progreso)   ↓8. Esperar confirmación   ↓9. Guardar dispositivo configurado   ↓10. Ir a Dashboard/Zonas
2. Gestión de Zonas
Dashboard/Zonas List   ↓[Crear Nueva Zona] → Formulario → Guardar → Volver a Lista   ↓[Seleccionar Zona] → Detalle Zona   ↓   ├─→ [Editar] → Formulario → Guardar   ├─→ [Agregar Automatización] → Formulario → Guardar   ├─→ [Control Manual] → Iniciar/Detener Riego   └─→ [Eliminar] → Confirmar → Eliminar
Aspectos Pendientes de Definir
1. Comunicación Remota (MQTT / AWS IoT Core)
Decisiones pendientes:
¿Servidor MQTT propio o AWS IoT Core?
¿Autenticación y seguridad?
¿Formato de mensajes JSON?
¿Frecuencia de sincronización?
Recomendación temporal:
Implementar interfaz abstracta para comunicación remota
Crear implementación mock para desarrollo
Dejar preparado para integración futura
2. Persistencia de Datos
¿Sincronización con servidor?
¿Almacenamiento local completo?
¿Estrategia de sincronización offline-first?
3. Autenticación y Seguridad
¿Login de usuario?
¿Múltiples dispositivos por usuario?
¿Compartir dispositivos entre usuarios?
4. Notificaciones Push
¿Notificaciones de eventos?
¿Alertas de humedad baja?
¿Recordatorios de mantenimiento?
Consideraciones de Diseño UI/UX
Principios
Simplicidad: Flujos claros y directos
Feedback visual: Indicadores de progreso y estado
Manejo de errores: Mensajes claros y acciones de recuperación
Accesibilidad: Contraste adecuado, tamaños de texto legibles
Pantallas Clave
BLEScanScreen:
Lista de dispositivos encontrados
Indicador de escaneo activo
Botón de refrescar
Estado de conexión
WiFiConfigScreen:
Formulario con validación en tiempo real
Barra de progreso de envío
Mensajes de éxito/error claros
Botón de reintentar en caso de error
ZonesListScreen:
Cards con información resumida
Filtros (individual/sector)
Búsqueda
Pull-to-refresh
ZoneFormScreen:
Formulario multi-paso o single-page
Selector de plantas (con opción de agregar nuevas)
Validación inline
Preview de zona
Tareas de Implementación Priorizadas
Fase 1: Configuración WiFi (MVP)
✅ Setup proyecto React Native CLI
✅ Configurar navegación básica
✅ Implementar servicio BLE
✅ Pantalla de escaneo BLE
✅ Pantalla de configuración WiFi
✅ Implementar protocolo de fragmentación
✅ Manejo de errores y reconexión
✅ Testing en dispositivo físico
Fase 2: Gestión de Zonas
✅ Pantalla de lista de zonas
✅ Pantalla de detalle de zona
✅ Formulario crear/editar zona
✅ Integración con almacenamiento local
✅ Validaciones y manejo de errores
Fase 3: Automatizaciones
✅ Lista de automatizaciones por zona
✅ Formulario crear/editar automatización
✅ Selector de día de la semana
✅ Selector de hora (time picker)
✅ Validaciones de horarios
Fase 4: Control y Monitoreo
✅ Control manual de riego
✅ Dashboard con estado general
✅ Actualización de estado en tiempo real (cuando esté disponible MQTT)
Fase 5: Comunicación Remota (Futuro)
⏳ Decidir MQTT vs AWS IoT Core
⏳ Implementar servicio de comunicación remota
⏳ Sincronización de datos
⏳ Notificaciones push
Testing
Casos de Prueba Críticos
BLE:
Escaneo y descubrimiento de dispositivos
Conexión y desconexión
Envío de chunks pequeños y grandes
Manejo de desconexión durante envío
Reconexión automática
WiFi Config:
PIN correcto e incorrecto
SSID y password de diferentes longitudes
Timeout de conexión
Confirmación de éxito
Zonas:
Crear zona individual y sector
Editar zona existente
Eliminar zona
Validaciones de formulario
Automatizaciones:
Crear automatización válida
Validar horarios (fin > inicio)
Múltiples días de la semana
Eliminar automatización
Notas Adicionales
Compatibilidad:
El ESP32 usa WateringZone pero mantiene alias Maceta para compatibilidad
La app debe usar WateringZone desde el inicio
Formato de Datos:
Los datos se serializan/deserializan en JSON
Usar los mismos tipos que el backend para consistencia
Manejo de Estado:
Considerar Context API o Redux/Zustand para estado global
AsyncStorage para persistencia local
Performance:
Optimizar renders en listas grandes
Lazy loading de imágenes si se agregan
Debounce en búsquedas
Internacionalización:
Preparar estructura para i18n (aunque inicialmente solo español)
Entregables Esperados
Código fuente completo y documentado
README con instrucciones de setup y desarrollo
Documentación de API/services
Guía de testing