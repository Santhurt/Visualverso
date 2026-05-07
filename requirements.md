# VisuaSet — Product Requirements Document

**Versión:** 1.0  
**Fecha:** Mayo 2026  
**Estado:** Borrador para revisión  
**Base:** Formato Avanzado de Producción Audiovisual VISUAVERSO

---

## Tabla de contenidos

1. [Visión del producto](#1-visión-del-producto)
2. [Problema y contexto](#2-problema-y-contexto)
3. [Usuarios objetivo](#3-usuarios-objetivo)
4. [Alcance del MVP](#4-alcance-del-mvp)
5. [Arquitectura de información](#5-arquitectura-de-información)
6. [Módulo 1 — Gestión de plantillas](#6-módulo-1--gestión-de-plantillas)
7. [Módulo 2 — Calendario de eventos](#7-módulo-2--calendario-de-eventos)
8. [Módulo 3 — Checklist de set](#8-módulo-3--checklist-de-set)
9. [Flujos de usuario principales](#9-flujos-de-usuario-principales)
10. [Modelo de datos](#10-modelo-de-datos)
11. [Requisitos no funcionales](#11-requisitos-no-funcionales)
12. [Pantallas requeridas (MVP)](#12-pantallas-requeridas-mvp)
13. [Reglas de negocio](#13-reglas-de-negocio)
14. [Backlog post-MVP](#14-backlog-post-mvp)
15. [Criterios de aceptación generales](#15-criterios-de-aceptación-generales)

---

## 1. Visión del producto

**VisuaSet** es una aplicación móvil para directores y productores audiovisuales que centraliza la gestión del equipamiento técnico de set. Permite crear listas de verificación personalizadas por tipo de producción, organizarlas en un calendario de eventos y confirmar su preparación antes de cada rodaje, eliminando omisiones por memoria o revisión manual.

### Propuesta de valor

> El director configura una vez, el sistema recuerda siempre.

- Reduce el riesgo de olvidar equipos críticos en el set.
- Adapta el checklist al tipo específico de producción.
- Ofrece visibilidad del estado de preparación desde el calendario.
- Está basado en el flujo real de producción audiovisual (preproducción → producción → postproducción).

---

## 2. Problema y contexto

### Situación actual

El equipo de VISUAVERSO utiliza un **Formato Avanzado de Producción Audiovisual** que estructura el trabajo en tres etapas:

- **Preproducción:** planeación, guion, locación y verificación de equipos.
- **Producción:** verificación durante el rodaje y control de material.
- **Postproducción:** descarga, edición y entrega.

Dentro de la etapa de preproducción, el formato incluye un **checklist de equipos** organizado por categorías:

| Categoría | Ítems incluidos |
|-----------|----------------|
| Cámara | Cámara, lentes, baterías, memorias |
| Audio | Micrófonos, grabadora, audífonos |
| Iluminación | LED, RGB, reflectores |
| Soporte | Trípode, gimbal |
| Datos | Disco duro, PC, red |

### Problema identificado

Este formato existe como documento estático (papel o archivo). El director debe:

1. Recordar o buscar el documento antes de cada producción.
2. Adaptar manualmente la lista según el tipo de evento.
3. No tiene visibilidad consolidada de los eventos futuros y su estado de preparación.
4. No existe trazabilidad de qué se verificó en cada producción pasada.

### Solución propuesta

Una aplicación móvil con dos pilares: **plantillas de equipos reutilizables** vinculadas a **eventos en un calendario**, con checklists de verificación activos por producción.

---

## 3. Usuarios objetivo

### Usuario primario

**Director / Productor audiovisual**

- Planifica y ejecuta producciones de video (entrevistas, exteriores, eventos, contenido de estudio).
- Trabaja con un equipo pequeño (1–5 personas) o de forma individual.
- Usa el teléfono como herramienta principal en campo.
- Necesita confirmar rápidamente que tiene todo antes de arrancar el set.

### Usuario secundario (post-MVP)

**Asistente de producción** que necesita conocer el listado de equipos asignados a un evento para prepararlo físicamente.

---

## 4. Alcance del MVP

### Incluido en MVP

| # | Funcionalidad | Módulo |
|---|---------------|--------|
| 1 | Crear, editar y eliminar plantillas de equipos | Plantillas |
| 2 | Plantillas predefinidas basadas en VISUAVERSO | Plantillas |
| 3 | Agregar / quitar ítems de equipos dentro de plantillas | Plantillas |
| 4 | Crear, editar y eliminar eventos de producción | Calendario |
| 5 | Vista de calendario mensual y semanal | Calendario |
| 6 | Asociar una plantilla a un evento | Calendario |
| 7 | Indicador de progreso del checklist en el calendario | Calendario |
| 8 | Ver y marcar ítems del checklist por evento | Checklist |
| 9 | Estados de ítem: verificado / pendiente / no aplica | Checklist |
| 10 | Barra de progreso de preparación del set | Checklist |
| 11 | Campo de observaciones por ítem | Checklist |
| 12 | Almacenamiento local (sin cuenta ni backend) | Infraestructura |

### Excluido del MVP

- Notificaciones y recordatorios automáticos.
- Multi-usuario / trabajo en equipo.
- Sincronización en la nube.
- Exportación a PDF.
- Historial de producciones.
- Notas de postproducción.
- Gestión del equipo humano (crew).

---

## 5. Arquitectura de información

```
VisuaSet
├── Inicio / Hoy
│   ├── Próximos eventos (vista compacta)
│   └── Acceso rápido al checklist del evento más cercano
│
├── Calendario
│   ├── Vista mensual
│   ├── Vista semanal
│   └── Detalle de evento → Checklist
│
├── Plantillas
│   ├── Listado de plantillas
│   ├── Plantillas predefinidas (VISUAVERSO)
│   ├── Crear nueva plantilla
│   └── Editar plantilla → Gestión de categorías e ítems
│
└── Ajustes (post-MVP)
    ├── Perfil / nombre del proyecto
    └── Exportar / respaldar datos
```

---

## 6. Módulo 1 — Gestión de plantillas

### Descripción

Las plantillas son configuraciones reutilizables de equipos asociadas a un tipo de producción. Son la base del sistema: cuando se crea un evento, se le asigna una plantilla y esta genera automáticamente el checklist del evento.

### 6.1 Plantillas predefinidas

La aplicación incluye las siguientes plantillas al primer inicio, basadas en el Formato VISUAVERSO:

| Nombre de plantilla | Descripción |
|---------------------|-------------|
| Entrevista en estudio | Set interior controlado con iluminación LED y audio directo |
| Exterior día | Rodaje en locación exterior con luz natural |
| Exterior noche | Rodaje en locación con iluminación artificial portátil |
| Evento en vivo | Cobertura de eventos con múltiples cámaras y audio ambiente |
| Producción completa | Plantilla completa con todos los ítems VISUAVERSO |

Cada plantilla predefinida incluye ítems preconfigurados por categoría. El usuario puede editarlas o usarlas como punto de partida para crear las propias.

### 6.2 Estructura de una plantilla

```
Plantilla
├── Nombre (texto libre, requerido)
├── Descripción (texto libre, opcional)
├── Tipo de rodaje (interior / exterior / ambos)
├── Condición de luz (día / noche / controlada)
└── Categorías de equipos
    ├── Categoría (nombre editable)
    │   ├── Ítem 1 (nombre, activo/inactivo por defecto)
    │   ├── Ítem 2
    │   └── ...
    └── + Agregar categoría
```

### 6.3 Funcionalidades del módulo

**REQ-T01 — Listar plantillas**
- La pantalla de plantillas muestra todas las plantillas disponibles (predefinidas + personalizadas).
- Cada tarjeta muestra: nombre, número de ítems totales y tipo de rodaje.
- Las plantillas predefinidas tienen una etiqueta visual diferenciadora.

**REQ-T02 — Crear plantilla**
- El usuario puede crear una plantilla desde cero.
- Campos obligatorios: nombre.
- Debe poder agregar al menos una categoría con al menos un ítem.
- Al guardar, la plantilla aparece en el listado.

**REQ-T03 — Editar plantilla**
- El usuario puede modificar cualquier plantilla (predefinidas o propias).
- Puede agregar, editar o eliminar categorías e ítems.
- Los cambios a una plantilla NO afectan los checklists de eventos ya creados (los eventos tienen una copia independiente).

**REQ-T04 — Duplicar plantilla**
- El usuario puede duplicar cualquier plantilla existente.
- La copia se crea con el nombre "Copia de [nombre original]".
- La copia es completamente editable.

**REQ-T05 — Eliminar plantilla**
- El usuario puede eliminar plantillas personalizadas.
- Antes de eliminar, se muestra confirmación indicando cuántos eventos usan esa plantilla (si aplica).
- Las plantillas predefinidas pueden ocultarse pero no eliminarse permanentemente.

**REQ-T06 — Gestión de categorías**
- Dentro de una plantilla, el usuario puede agregar categorías con nombre personalizado.
- Las categorías predefinidas del formato VISUAVERSO son: Cámara, Audio, Iluminación, Soporte, Datos.
- El usuario puede reordenar categorías mediante drag-and-drop.

**REQ-T07 — Gestión de ítems**
- Dentro de cada categoría, el usuario puede agregar ítems con nombre de texto libre.
- Cada ítem puede tener un estado por defecto: activo (se incluye en el checklist) o inactivo (se incluye como "no aplica").
- El usuario puede reordenar ítems dentro de la categoría.

### 6.4 Ítems predefinidos por categoría (Plantilla base VISUAVERSO)

```
Cámara
  ☐ Cámara principal
  ☐ Lentes
  ☐ Baterías cámara
  ☐ Memorias / tarjetas SD
  ☐ Cargador de baterías

Audio
  ☐ Micrófono principal
  ☐ Micrófono de solapa (lavalier)
  ☐ Grabadora de audio
  ☐ Audífonos de monitoreo
  ☐ Cables XLR / adaptadores

Iluminación
  ☐ Luz LED principal
  ☐ Luz RGB de relleno
  ☐ Reflectores / difusores
  ☐ Soportes de luces
  ☐ Extensiones eléctricas

Soporte
  ☐ Trípode
  ☐ Gimbal / estabilizador
  ☐ Monopié

Datos
  ☐ Disco duro externo
  ☐ Laptop / PC
  ☐ Cables de transferencia
  ☐ Conexión de red (si aplica)
```

---

## 7. Módulo 2 — Calendario de eventos

### Descripción

El calendario permite al director visualizar y gestionar los eventos de producción en el tiempo. Cada evento representa una sesión de rodaje o producción, y tiene asociado un checklist derivado de una plantilla.

### 7.1 Estructura de un evento

```
Evento
├── Nombre del proyecto (texto libre, requerido)
├── Fecha de inicio (requerido)
├── Hora de inicio (opcional)
├── Fecha de fin (opcional, por defecto igual a inicio)
├── Locación (texto libre, opcional)
├── Tipo de producción: Interior / Exterior / Mixto
├── Condición de luz: Día / Noche / Controlada
├── Etapa VISUAVERSO: Preproducción / Producción / Postproducción
├── Plantilla asignada (requerido)
├── Notas generales (texto libre, opcional)
└── Checklist (generado automáticamente desde la plantilla)
```

### 7.2 Funcionalidades del módulo

**REQ-C01 — Vista de calendario mensual**
- Muestra los días del mes con indicadores visuales en los días que tienen eventos.
- Los eventos se distinguen por etapa (color por etapa VISUAVERSO).
- Al tocar un día con eventos, se despliega la lista de eventos de ese día.

**REQ-C02 — Vista de calendario semanal**
- Muestra los 7 días de la semana con los eventos listados por día.
- Cada evento muestra: nombre, hora y barra de progreso del checklist.

**REQ-C03 — Pantalla de inicio / Hoy**
- Muestra los eventos del día actual y los próximos 7 días.
- Acceso directo al checklist de cada evento visible.
- Si no hay eventos próximos, muestra botón de acción para crear uno.

**REQ-C04 — Crear evento**
- Formulario con los campos de la estructura del evento.
- La selección de plantilla es obligatoria para crear el evento.
- Al confirmar, se genera una copia independiente del checklist basada en la plantilla seleccionada.
- El evento aparece en el calendario en la fecha correspondiente.

**REQ-C05 — Editar evento**
- El usuario puede modificar todos los campos del evento excepto la plantilla asignada.
- Si el usuario necesita cambiar la plantilla, debe crear un nuevo evento (para preservar el checklist ya trabajado).
- Los cambios de fecha, nombre y locación se reflejan inmediatamente en el calendario.

**REQ-C06 — Eliminar evento**
- El usuario puede eliminar un evento con confirmación previa.
- Al eliminar, se elimina también el checklist asociado.

**REQ-C07 — Indicador de progreso en el calendario**
- Cada evento en el calendario muestra una barra o porcentaje de completado del checklist.
- Estados visuales del evento según progreso:
  - **Sin iniciar** (0%): sin color / gris
  - **En progreso** (1–99%): color de la etapa con relleno parcial
  - **Listo** (100%): color sólido de la etapa con ícono de verificación

**REQ-C08 — Etiquetas de etapa VISUAVERSO**
- Preproducción: color morado (`#7F77DD`)
- Producción: color teal (`#1D9E75`)
- Postproducción: color ámbar (`#BA7517`)

---

## 8. Módulo 3 — Checklist de set

### Descripción

El checklist es la interfaz de verificación activa de un evento. Se genera automáticamente al crear el evento desde una plantilla y el director lo usa para confirmar que tiene todo el equipamiento necesario antes y durante el rodaje.

### 8.1 Estructura del checklist

```
Checklist del evento
├── Encabezado: nombre del evento, fecha, locación
├── Barra de progreso global (ítems verificados / ítems totales)
├── Categorías (heredadas de la plantilla)
│   ├── Nombre de categoría + contador (ej. 3/5 verificados)
│   └── Ítems
│       ├── Nombre del ítem
│       ├── Estado: pendiente / verificado / no aplica
│       └── Observación (campo de texto, opcional)
└── Botón: marcar todo como verificado
```

### 8.2 Funcionalidades del módulo

**REQ-CH01 — Ver checklist de un evento**
- Accesible desde el calendario (tap en evento → checklist).
- Accesible desde la pantalla de inicio (evento más próximo).
- Muestra todos los ítems heredados de la plantilla al momento de creación del evento.

**REQ-CH02 — Cambiar estado de un ítem**
- El usuario puede tocar un ítem para cambiar su estado de forma cíclica:
  - Pendiente → Verificado → No aplica → Pendiente
- El cambio se refleja inmediatamente en el contador de la categoría y en la barra de progreso global.

**REQ-CH03 — Agregar observación a un ítem**
- Al mantener presionado un ítem (o al tocar un ícono de nota), se abre un campo de texto.
- El texto ingresado se guarda como observación del ítem.
- Los ítems con observación muestran un indicador visual (ícono de nota).

**REQ-CH04 — Agregar ítem al checklist de un evento**
- El usuario puede agregar ítems adicionales directamente al checklist de un evento específico.
- Estos ítems adicionales no afectan la plantilla original.
- Se agregan al final de la categoría correspondiente o en una categoría nueva.

**REQ-CH05 — Barra de progreso**
- Se calcula como: `(ítems verificados + ítems no aplica) / ítems totales × 100`
- Los ítems marcados como "no aplica" cuentan como completados para el cálculo del progreso.
- La barra muestra el porcentaje numérico junto al indicador gráfico.

**REQ-CH06 — Acción de marcar todo como verificado**
- Botón disponible en la parte inferior del checklist.
- Acción protegida con confirmación (alerta: "¿Marcar todos los ítems como verificados?").
- Solo marca los ítems en estado "pendiente"; los "no aplica" no se modifican.

**REQ-CH07 — Resumen de estado por categoría**
- Cada categoría muestra un encabezado colapsable con el conteo de ítems verificados vs. totales.
- El usuario puede colapsar/expandir categorías para navegar más fácilmente en listas largas.

**REQ-CH08 — Persistencia automática**
- Todos los cambios en el checklist se guardan automáticamente al realizarse.
- No existe botón de "guardar" — el guardado es continuo.

---

## 9. Flujos de usuario principales

### Flujo 1 — Primera vez: configurar y lanzar

```
Abrir app por primera vez
  → Pantalla de bienvenida (nombre del director / proyecto)
  → Guardar y acceder al inicio
  → Ver plantillas predefinidas disponibles
  → Crear primer evento
    → Seleccionar fecha
    → Seleccionar plantilla predefinida
    → Guardar evento
  → Ver checklist generado automáticamente
  → Marcar ítems antes del rodaje
```

### Flujo 2 — Uso habitual (director preparando un rodaje)

```
Abrir app → Pantalla de inicio (Hoy)
  → Ver evento próximo con progreso actual
  → Tap en evento → Ver checklist
  → Revisar ítems pendientes por categoría
  → Marcar ítems conforme se empaca el equipo
  → Barra de progreso llega a 100%
  → Evento marcado como "listo" en el calendario
```

### Flujo 3 — Crear tipo de evento nuevo

```
Ir a Plantillas
  → Tap en "Nueva plantilla"
  → Nombrar: "Documental exterior"
  → Seleccionar tipo de rodaje: Exterior
  → Agregar ítems en categorías existentes o nuevas
  → Guardar plantilla
  → Ir a Calendario → Nuevo evento
  → Asignar plantilla "Documental exterior"
  → El checklist generado refleja la nueva configuración
```

### Flujo 4 — Modificar plantilla existente

```
Ir a Plantillas → Seleccionar plantilla
  → Editar → Agregar ítem "Drone" en categoría Soporte
  → Guardar
  → Los eventos futuros creados con esta plantilla incluirán el nuevo ítem
  → Los eventos ya creados NO se modifican (copia independiente)
```

---

## 10. Modelo de datos

### Entidades principales

```
Template (Plantilla)
├── id: string (UUID)
├── name: string
├── description: string | null
├── shootType: 'interior' | 'exterior' | 'mixed'
├── lightCondition: 'day' | 'night' | 'controlled'
├── isPredefined: boolean
├── categories: Category[]
├── createdAt: timestamp
└── updatedAt: timestamp

Category (Categoría dentro de una plantilla)
├── id: string (UUID)
├── templateId: string (FK)
├── name: string
├── order: number
└── items: Item[]

Item (Ítem dentro de una categoría de plantilla)
├── id: string (UUID)
├── categoryId: string (FK)
├── name: string
├── defaultActive: boolean
└── order: number

Event (Evento de producción)
├── id: string (UUID)
├── name: string
├── startDate: date
├── startTime: time | null
├── endDate: date | null
├── location: string | null
├── shootType: 'interior' | 'exterior' | 'mixed'
├── lightCondition: 'day' | 'night' | 'controlled'
├── stage: 'preproduction' | 'production' | 'postproduction'
├── templateId: string (FK, referencia histórica)
├── notes: string | null
├── checklist: ChecklistCategory[]
├── createdAt: timestamp
└── updatedAt: timestamp

ChecklistCategory (Categoría en el checklist de un evento)
├── id: string (UUID)
├── eventId: string (FK)
├── name: string
├── order: number
└── checklistItems: ChecklistItem[]

ChecklistItem (Ítem en el checklist de un evento)
├── id: string (UUID)
├── checklistCategoryId: string (FK)
├── name: string
├── status: 'pending' | 'verified' | 'not_applicable'
├── note: string | null
└── order: number
```

### Notas del modelo

- `ChecklistCategory` y `ChecklistItem` son copias independientes de `Category` e `Item` al momento de crear el evento. Modificar la plantilla no altera los checklists existentes.
- El progreso del evento se calcula en tiempo de ejecución (no se persiste) para evitar inconsistencias.
- El almacenamiento en MVP es local (AsyncStorage en React Native o SQLite).

---

## 11. Requisitos no funcionales

### Rendimiento

- **RNF-01** — La aplicación debe iniciar en menos de 2 segundos en dispositivos de gama media (2020 en adelante).
- **RNF-02** — Los cambios en el checklist deben reflejarse visualmente en menos de 100ms.
- **RNF-03** — La navegación entre pantallas no debe mostrar estados de carga visibles para datos locales.

### Usabilidad

- **RNF-04** — La aplicación debe ser operable con una sola mano en la mayoría de las pantallas.
- **RNF-05** — Los elementos interactivos táctiles deben tener un área mínima de 44×44 puntos.
- **RNF-06** — El flujo de verificación de checklist (abrir → marcar ítem) debe completarse en máximo 2 taps.
- **RNF-07** — La app debe funcionar sin conexión a internet en todas sus funcionalidades MVP.

### Compatibilidad

- **RNF-08** — Soporte para iOS 15+ y Android 10+.
- **RNF-09** — Diseño adaptado para pantallas entre 375px y 430px de ancho (teléfonos estándar y Plus/Pro Max).
- **RNF-10** — Soporte para modo claro y modo oscuro del sistema operativo.

### Datos

- **RNF-11** — Los datos deben persistir entre sesiones de la aplicación.
- **RNF-12** — No se debe requerir cuenta de usuario ni conexión para el funcionamiento del MVP.
- **RNF-13** — En caso de cierre inesperado, no se debe perder ningún cambio realizado en el checklist.

---

## 12. Pantallas requeridas (MVP)

| # | Pantalla | Descripción |
|---|----------|-------------|
| 1 | **Onboarding** | Bienvenida y nombre del director/proyecto. Solo en primer inicio. |
| 2 | **Inicio / Hoy** | Resumen de eventos del día y próximos 7 días con progreso. |
| 3 | **Calendario — Vista mensual** | Mes completo con indicadores de eventos por día. |
| 4 | **Calendario — Vista semanal** | Semana con listado de eventos y progreso por día. |
| 5 | **Crear / editar evento** | Formulario completo de creación y edición de evento. |
| 6 | **Detalle de evento** | Vista del evento con acceso al checklist y datos del evento. |
| 7 | **Checklist del evento** | Listado de ítems por categoría con controles de verificación. |
| 8 | **Listado de plantillas** | Todas las plantillas disponibles (predefinidas + personalizadas). |
| 9 | **Crear / editar plantilla** | Editor de plantilla con gestión de categorías e ítems. |
| 10 | **Detalle de plantilla** | Vista previa de una plantilla con todos sus ítems. |

---

## 13. Reglas de negocio

**RN-01 — Independencia del checklist:** Al crear un evento con una plantilla, se genera una copia independiente del checklist. Los cambios posteriores en la plantilla no afectan los eventos ya creados.

**RN-02 — Cálculo de progreso:** El progreso de un evento se calcula como `(verificados + no_aplica) / total_ítems`. Un evento sin ítems muestra 0%.

**RN-03 — Ítem mínimo:** Una plantilla debe tener al menos una categoría y un ítem para poder asignarse a un evento.

**RN-04 — Nombre único de plantilla:** No se permite crear dos plantillas con el mismo nombre exacto.

**RN-05 — Evento sin fecha pasada bloqueada:** El sistema permite crear eventos con fechas pasadas (para registrar producciones ya realizadas), pero los muestra de forma diferenciada en el calendario.

**RN-06 — Eliminación de plantilla con eventos activos:** Si una plantilla está asignada a eventos futuros, el sistema advierte antes de eliminarla. Los eventos existentes conservan su checklist independientemente.

**RN-07 — Estado "no aplica":** Los ítems marcados como "no aplica" se contabilizan como completados en el progreso, ya que el director tomó una decisión consciente sobre ese ítem.

**RN-08 — Plantillas predefinidas no eliminables:** Las plantillas que vienen con la aplicación pueden ocultarse del listado principal pero no eliminarse, para preservar la posibilidad de restaurarlas.

---

## 14. Backlog post-MVP

Las siguientes funcionalidades están identificadas y priorizadas para versiones futuras, ordenadas por valor estimado:

### Prioridad alta

| ID | Funcionalidad | Justificación |
|----|---------------|---------------|
| BK-01 | Notificaciones y recordatorios previos al evento | Reduce el riesgo de no revisar el checklist a tiempo |
| BK-02 | Exportar checklist como PDF | Permite compartir el estado con el equipo o el cliente |
| BK-03 | Historial y estadísticas de eventos pasados | Permite al director analizar patrones de producción |

### Prioridad media

| ID | Funcionalidad | Justificación |
|----|---------------|---------------|
| BK-04 | Sincronización en la nube (iCloud / Google Drive) | Respaldo y acceso desde múltiples dispositivos |
| BK-05 | Notas de postproducción por evento | Completa el flujo del Formato VISUAVERSO en la app |
| BK-06 | Gestión de crew (equipo humano) por evento | Completa la visión de producción integral |

### Prioridad baja

| ID | Funcionalidad | Justificación |
|----|---------------|---------------|
| BK-07 | Multi-usuario / modo equipo | Necesario solo cuando el equipo crece |
| BK-08 | Integración con Google Calendar / iCal | Consolida el calendario de producción con el personal |
| BK-09 | Galería de fotos de referencia por evento | Útil para guardar referencias de locación o set |
| BK-10 | Modo oscuro personalizado (más allá del sistema) | Mejora de UI para uso nocturno en set |

---

## 15. Criterios de aceptación generales

Un feature se considera completo cuando:

- [ ] Cumple todos los requisitos funcionales definidos en su sección.
- [ ] Funciona sin conexión a internet.
- [ ] Los datos persisten al cerrar y reabrir la aplicación.
- [ ] Se adapta correctamente a iOS y Android.
- [ ] Funciona tanto en modo claro como en modo oscuro.
- [ ] El flujo de usuario puede completarse sin instrucciones adicionales (UX autoexplicativa).
- [ ] No existe pérdida de datos ante interrupciones (llamada, cambio de app, cierre forzado).
- [ ] Los elementos táctiles cumplen el tamaño mínimo de 44×44 puntos.

---

*Documento preparado como guía principal de desarrollo del proyecto VisuaSet.*  
*Basado en el Formato Avanzado de Producción Audiovisual de VISUAVERSO.*
