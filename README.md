# VisuaVerso

> Gestión de set audiovisual en tu bolsillo.

VisuaVerso es una aplicación móvil para equipos de producción audiovisual que necesitan organizar, verificar y documentar el equipamiento de cada rodaje. Crea eventos, asigna plantillas de chequeo por tipo de producción y exporta el estado del set como PDF.

---

## Características principales

- **Eventos de producción** — crea y gestiona rodajes con fecha, horario, lugar, tipo de luz y etapa (preproducción / producción / postproducción).
- **Lista de chequeo interactiva** — cada ítem puede marcarse como *verificado*, *pendiente* o *no aplica*, con notas opcionales por ítem.
- **Barra de progreso en tiempo real** — visualiza el avance del set de un vistazo.
- **Plantillas predefinidas** — cinco plantillas listas para usar:
  - Entrevista en estudio
  - Exterior día
  - Exterior noche
  - Evento en vivo
  - Producción completa
- **Plantillas personalizadas** — crea y edita tus propias plantillas de equipo.
- **Calendario de eventos** — vista mensual con indicadores de progreso por día.
- **Exportar a PDF** — genera y comparte un reporte completo del checklist con toda la info del evento, estadísticas de progreso y estado de cada ítem.
- **Modo oscuro** — soportado automáticamente según las preferencias del sistema.
- **100 % offline** — todos los datos se almacenan localmente en el dispositivo.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework | [Expo](https://expo.dev) ~54 / [React Native](https://reactnative.dev) 0.81 |
| Navegación | [expo-router](https://expo.github.io/router) v6 (file-based routing) |
| Estado | React Context + `useReducer` + AsyncStorage |
| Estilos | StyleSheet nativo + NativeWind (Tailwind) |
| Arquitectura RN | New Architecture (JSI / Fabric) habilitada |
| Animaciones | react-native-reanimated + react-native-worklets |
| PDF | expo-print + expo-sharing |
| Lenguaje | TypeScript (modo strict) |

---

## Estructura del proyecto

```
visuaverso/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Pantalla "Hoy" — eventos del día
│   │   ├── calendar.tsx       # Vista de calendario
│   │   └── templates.tsx      # Listado de plantillas
│   ├── event/
│   │   ├── [id].tsx           # Detalle de evento
│   │   ├── [id]/
│   │   │   ├── checklist.tsx  # Lista de chequeo interactiva
│   │   │   └── edit.tsx       # Editar evento
│   │   └── new.tsx            # Crear evento
│   ├── template/
│   │   ├── [id].tsx           # Detalle de plantilla
│   │   ├── [id]/edit.tsx      # Editar plantilla
│   │   └── new.tsx            # Crear plantilla
│   └── onboarding.tsx
├── components/ui/             # Componentes reutilizables
├── constants/theme.ts         # Colores, tipografía, espaciado
├── data/predefined-templates.ts
├── hooks/
├── lib/
│   ├── date.ts
│   └── export-pdf.ts          # Generación de PDF
├── store/app-store.tsx        # Estado global
└── types/index.ts             # Tipos de dominio
```

---

## Requisitos previos

- [Node.js](https://nodejs.org) 18 o superior
- [Expo CLI](https://docs.expo.dev/more/expo-cli/) (`npm install -g expo-cli`)
- Para iOS: Xcode + simulador, o la app **Expo Go** en un iPhone
- Para Android: Android Studio + emulador, o la app **Expo Go** en un Android

---

## Instalación y ejecución

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/visuaverso.git
cd visuaverso

# Instalar dependencias
npm install

# Iniciar el servidor de desarrollo
npx expo start
```

Desde la terminal de Expo puedes abrir la app en:

| Opción | Comando |
|---|---|
| Expo Go (QR) | Escanea el QR con la app Expo Go |
| Android | `npm run android` |
| iOS | `npm run ios` |
| Web | `npm run web` |

---

## Scripts disponibles

```bash
npm run android       # Emulador Android
npm run ios           # Simulador iOS
npm run web           # Navegador web
npm run lint          # ESLint vía expo lint
npm run reset-project # Reinicia la carpeta app/ a estado inicial
```

---

## Exportación a PDF

Desde la pantalla de checklist de cualquier evento, pulsa el ícono de compartir (↑) en la esquina superior derecha. La app genera un PDF con:

- Información completa del evento (nombre, fecha, lugar, tipo de rodaje, etapa)
- Barra de progreso y estadísticas globales
- Todas las categorías con el estado de cada ítem y sus notas
- Notas generales del evento
- Fecha de generación

El PDF se puede guardar en Archivos, enviar por correo, WhatsApp o cualquier app instalada en el dispositivo.

---

## Licencia

MIT
