# SILOC

## Sistema de Inteligencia Logística

### MANUAL DE APLICACIÓN CÓDIGO FUENTE

---

**Versión:** 1.0.0  
**Proyecto:** pre-log  
**Tecnología principal:** Expo Router + React Native Web  
**Fecha:** ____ / ____ / ______  
**Elaborado por:** ____________________________  
**Revisado por:** ____________________________  
**Aprobado por:** ____________________________  

---

## ÍNDICE

1. Arquitectura General de la Aplicación
2. Módulo de Autenticación
   2.1. Inicio de Sesión (Login)
   2.2. Restauración y Cierre de Sesión
3. Módulo Principal
   3.1. Dashboard Global
   3.2. Carga de Datos
4. Módulo de Análisis Predictivo
   4.1. Riesgo de Entrega
   4.2. Impacto Financiero
   4.3. Deterioro del Cliente
   4.4. Priorización Predictiva
   4.5. Análisis de Alertas
5. Módulo de Automatización
   5.1. Automatización ETL
   5.2. Gestión de Alertas
   5.3. Bitácora de Alertas
6. Núcleo de Integración HTTP
7. Resumen de Endpoints

---

## 1. Arquitectura General de la Aplicación

La aplicación SILOC está construida sobre **Expo**, **React 19**, **React Native 0.85**, **expo-router** y una capa propia de clientes HTTP. La interfaz se organiza en pantallas dentro de `src/app`, mientras que la integración con los servicios backend se concentra en `src/api` y `src/services`.

El flujo general de la aplicación es el siguiente:

1. El usuario se autentica mediante Keycloak y proveedores sociales.
2. El token de acceso se almacena localmente.
3. Las pantallas protegidas consumen datos mediante clientes HTTP autenticados.
4. Cada módulo obtiene información desde endpoints específicos y la transforma en componentes de visualización para dashboard, tablas, filtros y métricas.

La configuración base de entorno se obtiene desde `src/lib/config.ts`, incluyendo la URL base del backend, el issuer de Keycloak, el client id y la lista de proveedores sociales permitidos.

**Ubicación del código**

- Frontend base: `src/app/_layout.tsx`, `src/app/(app)/_layout.tsx`
- Configuración: `src/lib/config.ts`
- Persistencia local: `src/lib/storage.ts`
- Contexto de sesión: `src/providers/session-provider.tsx`
- Cliente HTTP base: `src/api/core/http-client.ts`

---

## 2. Módulo de Autenticación

### 2.1. Inicio de Sesión (Login)

El usuario accede a SILOC desde la pantalla de autenticación ubicada en `src/app/sign-in.tsx`. Esta pantalla construye un flujo de inicio de sesión con **expo-auth-session** y soporta acceso mediante proveedores externos configurados, además de la opción de autenticación directa con la cuenta del portal.

Cuando el usuario pulsa una opción de acceso, la pantalla crea un `AuthRequest` con PKCE, construye el `redirectUri`, invoca el flujo remoto de autenticación y, al recibir el `authorization code`, realiza el intercambio por token usando `exchangeAuthorizationCode`. Después, el token se valida consumiendo `/auth/me`, con lo que se obtiene el perfil autenticado y se habilita el acceso al sistema.

**Figura 01**  
Flujo de Inicio de Sesión

```text
[ Pegue aquí la imagen o diagrama del flujo de login ]
```

**Ubicación del código**

- Pantalla login: `src/app/sign-in.tsx`
- Provider de sesión: `src/providers/session-provider.tsx`
- Cliente auth: `src/api/auth/client.ts`
- Configuración OAuth/Keycloak: `src/lib/config.ts`

### 2.2. Restauración y Cierre de Sesión

Una vez autenticado el usuario, la aplicación almacena el token en `storage` bajo la clave `siloc_session`. Cuando la app vuelve a cargarse, `SessionProvider` ejecuta `restoreSession`, recupera el token persistido y llama a `/auth/me` para reconstruir el estado del usuario.

El cierre de sesión se realiza desde el método `signOut`, el cual elimina el token guardado, limpia el estado local y devuelve al usuario al flujo no autenticado. De esta forma, el control de acceso se centraliza completamente en el contexto de sesión.

**Ubicación del código**

- Restauración de sesión: `src/providers/session-provider.tsx`
- Storage local: `src/lib/storage.ts`
- Lectura de perfil autenticado: `src/api/auth/client.ts`

---

## 3. Módulo Principal

### 3.1. Dashboard Global

La pantalla `src/app/(app)/dashboard.tsx` funciona como vista consolidada del sistema. Durante su carga, ejecuta tres solicitudes en paralelo: dashboard analítico, estado del dataset actual y priorización predictiva. La pantalla combina estas respuestas para poblar indicadores, breakdowns comerciales, métricas de cobertura y una lista de elementos priorizados.

El módulo usa `analyticsApi.dashboard`, `datasetsApi.current` y `predictivePrioritizationService.getPrioritization`. A nivel de interfaz, los resultados son representados mediante tarjetas estadísticas, listas de barras y componentes de apoyo como `PredictivePrioritizationCard`.

**Ubicación del código**

- Pantalla dashboard: `src/app/(app)/dashboard.tsx`
- Cliente analytics: `src/api/analytics/client.ts`
- Cliente datasets: `src/api/datasets/client.ts`
- Servicio de priorización: `src/services/predictive-prioritization.service.ts`
- Cliente prediction: `src/api/prediction/client.ts`

### 3.2. Carga de Datos

La pantalla `src/app/(app)/uploads.tsx` implementa el flujo de carga de archivos del sistema. En web, utiliza un `input type="file"` para seleccionar archivos `.csv`, `.xlsx` o `.xls`, valida el nombre del archivo contra una expresión regular y, posteriormente, envía el archivo al backend en formato `FormData`.

Además de la carga, la pantalla consulta el dataset actual y el historial de cargas. Tras una subida exitosa, actualiza automáticamente las métricas de dataset y vuelve a consultar la bitácora de archivos enviados. Esto permite mantener una vista sincronizada entre validación de datos, cobertura analítica e histórico de ingestión.

**Figura 02**  
Flujo de Carga de Datos

```text
[ Pegue aquí la imagen o diagrama del flujo de carga ]
```

**Ubicación del código**

- Pantalla uploads: `src/app/(app)/uploads.tsx`
- Cliente datasets: `src/api/datasets/client.ts`
- Payload de upload: `src/api/datasets/payloads.ts`
- Respuestas de dataset: `src/api/datasets/responses.ts`

---

## 4. Módulo de Análisis Predictivo

### 4.1. Riesgo de Entrega

La pantalla `src/app/(app)/late-delivery.tsx` consulta el endpoint de riesgo logístico por pedido. El componente mantiene estado local para filtros de nivel de riesgo y búsqueda por `Order Id`, y cada cambio dispara una nueva solicitud al backend mediante `analyticsApi.lateDelivery`.

La respuesta se usa para componer KPIs, una distribución gráfica del riesgo y una tabla de pedidos con indicadores de clasificación, completitud y disponibilidad del módulo. La conversión de filtros a query string se realiza con `toApiQuery`.

**Ubicación del código**

- Pantalla riesgo de entrega: `src/app/(app)/late-delivery.tsx`
- Cliente analytics: `src/api/analytics/client.ts`
- Payloads analytics: `src/api/analytics/payloads.ts`
- Responses analytics: `src/api/analytics/responses.ts`

### 4.2. Impacto Financiero

La pantalla `src/app/(app)/financial-impact.tsx` implementa la visualización del impacto económico por pedido. El usuario puede alternar el filtro de impacto y cada selección vuelve a consultar el backend mediante `analyticsApi.financialImpact`.

La respuesta incluye resumen financiero, puntos de dispersión para el gráfico, cola de casos críticos y tabla detallada. El frontend no calcula el modelo financiero, solo consume y representa los resultados ya procesados por el backend.

**Ubicación del código**

- Pantalla impacto financiero: `src/app/(app)/financial-impact.tsx`
- Cliente analytics: `src/api/analytics/client.ts`
- Tipos de respuesta: `src/api/analytics/responses.ts`

### 4.3. Deterioro del Cliente

La pantalla `src/app/(app)/customer-deterioration.tsx` consume señales agregadas por cliente para determinar su estado operativo o comercial. El filtro por estado modifica la consulta a `analyticsApi.customerDeterioration`, y el resultado se muestra en forma de estadísticas, barras de distribución y tabla de clientes.

Este módulo depende totalmente de los datos consolidados previamente cargados en el sistema y de la agregación expuesta por el backend.

**Ubicación del código**

- Pantalla deterioro del cliente: `src/app/(app)/customer-deterioration.tsx`
- Cliente analytics: `src/api/analytics/client.ts`
- Tipos de respuesta: `src/api/analytics/responses.ts`

### 4.4. Priorización Predictiva

La priorización predictiva se consume desde `predictivePrioritizationService`, el cual encapsula el cliente `predictionApi`. El componente de visualización `src/components/app/prediction/predictive-prioritization-card.tsx` ordena los resultados por probabilidad descendente, toma los primeros registros y los presenta con badges de riesgo y barras de probabilidad.

Este bloque se integra actualmente dentro del dashboard global, pero constituye un submódulo propio de apoyo a la decisión.

**Ubicación del código**

- Componente de priorización: `src/components/app/prediction/predictive-prioritization-card.tsx`
- Servicio prediction: `src/services/predictive-prioritization.service.ts`
- Cliente prediction: `src/api/prediction/client.ts`

### 4.5. Análisis de Alertas

La pantalla `src/app/(app)/alerts-analytics.tsx` consulta el resumen analítico de alertas mediante `alertAnalyticsService.getAnalytics`. El servicio delega en `alertsAnalyticsApi`, que a su vez consume el endpoint de métricas de alertas.

El resultado abastece tarjetas estadísticas, barras por tipo, barras por estado, barras de últimos siete días y una tabla de clientes recurrentes. El procesamiento adicional en frontend es mínimo y se enfoca únicamente en presentación.

**Ubicación del código**

- Pantalla análisis de alertas: `src/app/(app)/alerts-analytics.tsx`
- Servicio alert analytics: `src/services/alert-analytics.service.ts`
- Cliente alert analytics: `src/api/alerts-analytics/client.ts`
- Responses alert analytics: `src/api/alerts-analytics/responses.ts`

---

## 5. Módulo de Automatización

### 5.1. Automatización ETL

La pantalla `src/app/(app)/automation.tsx` administra el estado operativo del pipeline automatizado. Durante la carga consulta simultáneamente la configuración y el historial de ejecuciones mediante `automationService.getConfig` y `automationService.getHistory`.

Las acciones disponibles son:

- Ejecutar una corrida inmediata con `runNow`
- Modificar la configuración mediante `updateConfig`
- Cambiar frecuencia, activación general y habilitación de carga manual

La pantalla representa el flujo ETL de forma visual y deja el historial de ejecuciones como tabla de trazabilidad.

**Ubicación del código**

- Pantalla automation: `src/app/(app)/automation.tsx`
- Servicio automation: `src/services/automation.service.ts`
- Cliente automation: `src/api/automation/client.ts`
- Payloads automation: `src/api/automation/payloads.ts`
- Responses automation: `src/api/automation/responses.ts`

### 5.2. Gestión de Alertas

La pantalla `src/app/(app)/alerts.tsx` gestiona las reglas automáticas de notificación. Al cargar, obtiene la lista de configuraciones desde `alertsService.getConfigs`. Cada tarjeta puede activar o desactivar una regla, y también abrir un modal para editar la plantilla asociada.

La activación utiliza `alertsService.toggleConfig`, mientras que la edición de mensaje usa `alertsService.saveTemplate`. El frontend centraliza la edición visual, pero la persistencia y validez de las plantillas se delega al backend.

**Ubicación del código**

- Pantalla gestión de alertas: `src/app/(app)/alerts.tsx`
- Modal de plantilla: `src/components/app/alerts/alert-template-modal.tsx`
- Servicio alerts: `src/services/alerts.service.ts`
- Cliente alerts: `src/api/alerts/client.ts`
- Payloads alerts: `src/api/alerts/payloads.ts`
- Responses alerts: `src/api/alerts/responses.ts`

### 5.3. Bitácora de Alertas

La pantalla `src/app/(app)/alert-log.tsx` proporciona trazabilidad sobre el histórico de alertas emitidas. Mantiene filtros locales de estado, riesgo y cliente; cada cambio relanza la consulta mediante `alertLogService.getLogs`.

Cuando el usuario pulsa **Ver detalle**, la pantalla solicita una carga adicional mediante `alertLogService.getDetail` y muestra el resultado en un modal de detalle. Con ello, el módulo separa la vista resumida de la inspección puntual de cada alerta.

**Ubicación del código**

- Pantalla bitácora: `src/app/(app)/alert-log.tsx`
- Modal de detalle: `src/components/app/alert-log/alert-detail-modal.tsx`
- Servicio alert log: `src/services/alert-log.service.ts`
- Cliente alert log: `src/api/alerts-log/client.ts`
- Payloads alert log: `src/api/alerts-log/payloads.ts`
- Responses alert log: `src/api/alerts-log/responses.ts`

---

## 6. Núcleo de Integración HTTP

La aplicación utiliza un cliente HTTP común definido en `src/api/core/http-client.ts`. Este módulo construye URLs a partir de `EXPO_PUBLIC_API_BASE_URL`, agrega automáticamente el token `Bearer` en las cabeceras y soporta tres tipos principales de interacción:

- `get`: consultas autenticadas con query params opcionales
- `json`: envíos `POST` o `PATCH` con cuerpo JSON
- `form`: envíos `POST` con `FormData`

La función `parseResponse` valida el estado HTTP y lanza errores legibles cuando la respuesta no es satisfactoria. Por su parte, `toApiQuery` transforma payloads de filtros en query strings limpios, omitiendo valores vacíos o nulos.

**Ubicación del código**

- Cliente HTTP: `src/api/core/http-client.ts`
- Builder de query: `src/api/core/query-builder.ts`
- Tipos comunes: `src/api/core/api-response.ts`

---

## 7. Resumen de Endpoints

La siguiente tabla resume los endpoints consumidos por el frontend dentro de este repositorio.

| Módulo | Método | Endpoint | Cliente |
| --- | --- | --- | --- |
| Auth | GET | `/auth/me` | `src/api/auth/client.ts` |
| Dataset | GET | `/datasets/current` | `src/api/datasets/client.ts` |
| Dataset | GET | `/datasets/uploads` | `src/api/datasets/client.ts` |
| Dataset | POST | `/datasets/uploads` | `src/api/datasets/client.ts` |
| Analytics | GET | `/analytics/dashboard` | `src/api/analytics/client.ts` |
| Analytics | GET | `/analytics/late-delivery` | `src/api/analytics/client.ts` |
| Analytics | GET | `/analytics/financial-impact` | `src/api/analytics/client.ts` |
| Analytics | GET | `/analytics/customer-deterioration` | `src/api/analytics/client.ts` |
| Prediction | GET | `/predictions/prioritization` | `src/api/prediction/client.ts` |
| Automation | GET | `/automation/config` | `src/api/automation/client.ts` |
| Automation | PATCH | `/automation/config` | `src/api/automation/client.ts` |
| Automation | POST | `/automation/run-now` | `src/api/automation/client.ts` |
| Automation | GET | `/automation/history` | `src/api/automation/client.ts` |
| Alerts | GET | `/alerts/configs` | `src/api/alerts/client.ts` |
| Alerts | PATCH | `/alerts/configs/:id` | `src/api/alerts/client.ts` |
| Alerts | POST | `/alerts/configs/:id/toggle` | `src/api/alerts/client.ts` |
| Alerts | PATCH | `/alerts/templates/:id` | `src/api/alerts/client.ts` |
| Alert Log | GET | `/alert-log` | `src/api/alerts-log/client.ts` |
| Alert Log | GET | `/alert-log/:id` | `src/api/alerts-log/client.ts` |
| Alert Analytics | GET | `/alert-analytics` | `src/api/alerts-analytics/client.ts` |

---

## Observaciones Finales

Este manual describe la estructura observable del frontend presente en el repositorio `pre-log`. La lógica de negocio avanzada, el entrenamiento de modelos y el procesamiento persistente de datos pertenecen al backend expuesto por los endpoints consumidos aquí. En consecuencia, este documento debe leerse como manual técnico de la aplicación cliente y de sus puntos de integración, no como descripción completa de toda la plataforma backend.
