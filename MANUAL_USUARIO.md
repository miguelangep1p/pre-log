# SILOC

## Sistema de Inteligencia Logística

### MANUAL DE USUARIO

---

**Versión:** 1.0.0  
**Proyecto:** pre-log  
**Fecha:** ____ / ____ / ______  
**Elaborado por:** ____________________________  
**Revisado por:** ____________________________  
**Aprobado por:** ____________________________  

---

## ÍNDICE

1. Módulo de Autenticación
   1.1. Inicio de Sesión (Login)
2. Navegación y Estructura General del Sistema
3. Módulo Principal
   3.1. Dashboard Global
   3.2. Carga de Datos
4. Módulo de Análisis Predictivo
   4.1. Riesgo de Entrega
   4.2. Impacto Financiero
   4.3. Deterioro del Cliente
   4.4. Análisis de Alertas
5. Módulo de Automatización
   5.1. Automatización ETL
   5.2. Gestión de Alertas
   5.3. Bitácora de Alertas
6. Cierre de Sesión
7. Recomendaciones de Uso
8. Control de Evidencias

---

## 1. Módulo de Autenticación

### 1.1. Inicio de Sesión (Login)

En esta pantalla el usuario accede al sistema SILOC mediante un proveedor de autenticación externo o utilizando su cuenta propia del portal. La interfaz presenta botones de acceso rápido para los proveedores configurados, así como la opción **Usar cuenta SILOC**, la cual redirige al flujo de autenticación principal del sistema. Una vez validadas las credenciales, el usuario es dirigido automáticamente al **Dashboard Global**, desde donde puede consultar la información consolidada del entorno logístico.

En caso de presentarse un problema durante el acceso, la pantalla muestra mensajes de error de autenticación para informar al usuario sobre el estado del intento de inicio de sesión.

**Figura 01**  
Pantalla de Inicio de Sesión

```text
[ Pegue aquí la imagen de la pantalla de login ]
```

---

## 2. Navegación y Estructura General del Sistema

El sistema SILOC organiza sus opciones mediante un menú lateral o superior, según el tamaño del dispositivo. La navegación se divide en tres grupos principales: **Principal**, **Análisis Predictivo** y **Automatización**. Esta distribución permite al usuario desplazarse rápidamente entre los tableros de consulta, la carga de datasets, el análisis de riesgos y la administración de reglas automáticas.

Dentro del grupo **Principal** se encuentran los accesos a **Dashboard Global** y **Carga de Datos**. En **Análisis Predictivo** se incluyen los módulos **Riesgo de Entrega**, **Impacto Financiero**, **Deterioro del Cliente** y **Análisis de Alertas**. Finalmente, el grupo **Automatización** reúne las vistas **Automatización ETL**, **Gestión de Alertas** y **Bitácora de Alertas**.

**Figura 02**  
Menú Principal del Sistema

```text
[ Pegue aquí la imagen del menú lateral o superior con todos los módulos ]
```

---

## 3. Módulo Principal

### 3.1. Dashboard Global

Al ingresar al **Dashboard Global**, el usuario visualiza una vista consolidada del comportamiento general del sistema y del dataset activo. En la parte superior se muestran indicadores clave como la cantidad de órdenes consolidadas, el ingreso total, la tasa de entregas a tiempo y el número de cargas realizadas. Estos valores permiten obtener un resumen inmediato del estado operativo de la plataforma.

En la zona media e inferior se presentan componentes gráficos y de análisis complementario, tales como cobertura por módulo, mercados con mayor ingreso, distribución por regiones y categorías, así como una sección de **Priorización Predictiva** que destaca los elementos con mayor probabilidad de atención prioritaria. Esta pantalla sirve como punto de partida para la toma de decisiones y para el ingreso a los módulos especializados.

**Figura 03**  
Pantalla de Dashboard Global

```text
[ Pegue aquí la imagen completa del dashboard ]
```

### 3.2. Carga de Datos

Este módulo permite al usuario cargar archivos de datos para consolidar la fuente global de información utilizada por SILOC. La interfaz está preparada para trabajar principalmente en la versión web y admite archivos en formatos **CSV**, **XLSX** y **XLS**. El usuario puede seleccionar el archivo desde su equipo o arrastrarlo al área de carga disponible en pantalla.

Antes del envío, el sistema valida el nombre del archivo y espera una convención con fecha, por ejemplo `orders_2025.csv` o `orders_2025-02.xlsx`. Una vez presionado el botón **Send to backend**, SILOC procesa la información y muestra un resultado de validación que incluye filas aceptadas, insertadas, actualizadas, cobertura por módulo, advertencias, errores y una vista previa del contenido. En la parte final de la pantalla también se encuentra el historial de cargas realizadas, lo que permite mantener trazabilidad sobre los archivos enviados.

**Figura 04**  
Pantalla de Carga de Datos

```text
[ Pegue aquí la imagen del formulario o zona de carga ]
```

**Figura 05**  
Pantalla de Validación de Carga

```text
[ Pegue aquí la imagen del resultado de validación ]
```

**Figura 06**  
Pantalla de Historial de Cargas

```text
[ Pegue aquí la imagen de la tabla de historial ]
```

---

## 4. Módulo de Análisis Predictivo

### 4.1. Riesgo de Entrega

En esta pantalla el usuario puede consultar el nivel de riesgo asociado a cada pedido dentro del dataset consolidado. En la parte superior se muestran indicadores con el total de pedidos analizados y la distribución porcentual entre niveles de riesgo alto, medio y bajo. Además, la interfaz presenta una visualización resumida de la distribución del riesgo y una referencia por regiones.

La pantalla incorpora filtros por categoría de riesgo y un campo de búsqueda por `Order Id`, lo cual facilita localizar pedidos específicos. En la tabla principal se detallan campos como identificador de pedido, región, modo de envío, diferencia detectada, nivel de riesgo, completitud de datos y disponibilidad del módulo. Esta vista permite priorizar casos operativos con mayor urgencia.

**Figura 07**  
Pantalla de Riesgo de Entrega

```text
[ Pegue aquí la imagen de KPIs, filtros y tabla de riesgo ]
```

### 4.2. Impacto Financiero

Este módulo permite analizar el efecto económico potencial derivado de pedidos con riesgo operativo. En la cabecera se muestran valores como pérdida potencial total, número de pedidos críticos y ratio promedio de rentabilidad. Con esta información, el usuario puede identificar de forma rápida el nivel de exposición financiera del negocio.

La pantalla incluye una visualización de dispersión denominada **Impact Spectrum**, donde se representa la relación entre la pérdida potencial y la rentabilidad. También se dispone de una cola de pedidos críticos y de filtros por nivel de impacto: **Todos**, **Alto**, **Medio** y **Bajo**. En la tabla detallada se exponen datos como pedido, impacto, nivel de riesgo, pérdida potencial, criticidad y completitud, permitiendo focalizar las acciones correctivas.

**Figura 08**  
Pantalla de Impacto Financiero

```text
[ Pegue aquí la imagen de KPIs, gráfico de impacto y tabla ]
```

### 4.3. Deterioro del Cliente

La pantalla de **Deterioro del Cliente** agrupa señales a nivel de cliente para identificar patrones de estabilidad, riesgo o deterioro. En la franja superior se observan métricas como total de clientes, clientes en deterioro, clientes en riesgo y clientes estables. Estos indicadores ofrecen una lectura rápida del estado comercial y logístico de la base atendida.

En la sección central se presenta la distribución por estado y un bloque de clientes prioritarios. Asimismo, la vista contiene filtros por condición y una tabla donde se muestran el cliente, segmento, total de pedidos, retrasos acumulados, frecuencia de compra y clasificación final. Este módulo resulta útil para definir seguimientos preventivos y acciones de fidelización o contención.

**Figura 09**  
Pantalla de Deterioro del Cliente

```text
[ Pegue aquí la imagen de distribución, clientes prioritarios y tabla ]
```

### 4.4. Análisis de Alertas

En esta pantalla se consolida la métrica operativa relacionada con las alertas generadas por el sistema predictivo. La interfaz informa cuántas alertas fueron enviadas durante el día, cuántas fallaron, cuántas fueron leídas y cuántos clientes se encuentran en condición crítica. De esta manera, el usuario puede monitorear la eficacia del flujo de notificación.

Adicionalmente, el sistema presenta gráficos por tipo de alerta, por estado y por comportamiento de los últimos siete días. En la parte inferior se muestra una tabla de clientes recurrentes con su cantidad de alertas, fecha de la última incidencia, nivel de riesgo actual y acción recomendada. Esta pantalla ayuda a identificar patrones de reincidencia y a mejorar la gestión de atención preventiva.

**Figura 10**  
Pantalla de Análisis de Alertas

```text
[ Pegue aquí la imagen de indicadores, barras y tabla de recurrencia ]
```

---

## 5. Módulo de Automatización

### 5.1. Automatización ETL

El módulo de **Automatización ETL** permite administrar el flujo automático de procesamiento de datos y su posterior consumo por los modelos predictivos. En la cabecera se muestran indicadores sobre el estado de la automatización, la fecha de la última ejecución y la cantidad de registros procesados. También se dispone del botón **Ejecutar ahora**, mediante el cual el usuario puede lanzar una corrida inmediata del proceso.

La pantalla describe el flujo completo del proceso: **BD externa**, **ETL**, **CSV**, **Bucket**, **Modelos** y **Dashboard**. Además, incorpora opciones de configuración para activar o desactivar la automatización, cambiar la frecuencia de ejecución entre diaria, semanal o personalizada, y habilitar o deshabilitar la carga manual. En la parte final se encuentra el historial de ejecuciones con fecha, tipo, estado, duración, archivo procesado y observaciones.

**Figura 11**  
Pantalla de Automatización ETL

```text
[ Pegue aquí la imagen del estado, configuración e historial ETL ]
```

### 5.2. Gestión de Alertas

En esta pantalla el usuario administra las reglas automáticas que gobiernan el envío de alertas generadas por los resultados predictivos. Cada tarjeta muestra el tipo de alerta, una descripción funcional, el canal de notificación, el umbral de riesgo, la frecuencia de envío, la fecha de actualización y el estado de activación.

Desde esta vista es posible activar o desactivar una configuración, así como editar la plantilla de mensaje asociada. La edición de plantilla permite ajustar el contenido que será enviado cuando una regla sea disparada por el sistema. Este módulo es clave para mantener alineada la comunicación automática con las necesidades operativas del negocio.

**Figura 12**  
Pantalla de Gestión de Alertas

```text
[ Pegue aquí la imagen de las tarjetas de configuración ]
```

**Figura 13**  
Pantalla de Edición de Plantilla de Alerta

```text
[ Pegue aquí la imagen del modal de edición de plantilla ]
```

### 5.3. Bitácora de Alertas

La **Bitácora de Alertas** concentra el registro histórico de todas las alertas generadas por SILOC. En la parte superior se muestran indicadores resumidos, tales como alertas enviadas, fallidas, leídas y críticas, lo que permite medir rápidamente el comportamiento reciente de las notificaciones.

La pantalla ofrece filtros por estado, nivel de riesgo y cliente, permitiendo segmentar la información según la necesidad del análisis. En la tabla principal se detallan campos como identificador, cliente, pedido, tipo de alerta, riesgo, probabilidad, medio, fecha, estado y acción. Cada registro cuenta con la opción **Ver detalle**, la cual abre una ventana con la información ampliada de la alerta seleccionada.

**Figura 14**  
Pantalla de Bitácora de Alertas

```text
[ Pegue aquí la imagen principal de la bitácora ]
```

**Figura 15**  
Pantalla de Detalle de Alerta

```text
[ Pegue aquí la imagen del modal de detalle ]
```

---

## 6. Cierre de Sesión

El sistema dispone de un botón **Sign out** ubicado en la parte inferior del menú de navegación. Al presionarlo, el usuario cierra su sesión activa y es redirigido nuevamente a la pantalla de autenticación. Esta función asegura el cierre correcto de la sesión y ayuda a preservar la seguridad del acceso.

**Figura 16**  
Botón de Cierre de Sesión

```text
[ Pegue aquí la imagen del botón de cierre de sesión ]
```

---

## 7. Recomendaciones de Uso

Para un uso correcto del sistema, se recomienda verificar siempre el nombre del archivo antes de cargarlo, revisar el dashboard después de cada actualización de datos, priorizar los pedidos con mayor riesgo o criticidad financiera y monitorear la bitácora cuando existan fallas de notificación. Asimismo, es conveniente mantener actualizadas las plantillas de alerta y validar periódicamente la configuración del flujo automático ETL.

---

## 8. Control de Evidencias

La siguiente tabla puede utilizarse para registrar el estado de las capturas pendientes de insertar en el documento final.

| Sección | Captura pendiente | Responsable | Fecha |
| --- | --- | --- | --- |
| Inicio de Sesión | Sí / No | __________ | __________ |
| Menú Principal | Sí / No | __________ | __________ |
| Dashboard Global | Sí / No | __________ | __________ |
| Carga de Datos | Sí / No | __________ | __________ |
| Validación de Carga | Sí / No | __________ | __________ |
| Historial de Cargas | Sí / No | __________ | __________ |
| Riesgo de Entrega | Sí / No | __________ | __________ |
| Impacto Financiero | Sí / No | __________ | __________ |
| Deterioro del Cliente | Sí / No | __________ | __________ |
| Análisis de Alertas | Sí / No | __________ | __________ |
| Automatización ETL | Sí / No | __________ | __________ |
| Gestión de Alertas | Sí / No | __________ | __________ |
| Edición de Plantilla | Sí / No | __________ | __________ |
| Bitácora de Alertas | Sí / No | __________ | __________ |
| Detalle de Alerta | Sí / No | __________ | __________ |
| Cierre de Sesión | Sí / No | __________ | __________ |
