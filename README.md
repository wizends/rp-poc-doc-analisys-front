# Document Analysis — Frontend

Interfaz web para el sistema de análisis y procesamiento masivo de archivos Excel. Construida con **React + TypeScript + Vite**.

## 🚀 Requisitos Previos

- [Node.js](https://nodejs.org/) v18 o superior
- El microservicio backend (`rp-poc-doc-analisys-ms`) corriendo en `http://localhost:3000`

## ⚙️ Configuración

El frontend actúa como un proxy hacia el backend. Las llamadas a `/v1/*` se redirigen automáticamente a `http://localhost:3000`. No necesitas configurar variables de entorno adicionales para desarrollo local.

## 🛠️ Instalación y Ejecución

### 1. Instalar dependencias

```bash
npm install
```

### 2. Levantar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en **[http://localhost:5173](http://localhost:5173)**.

> **Nota:** Asegúrate de tener el backend corriendo antes de usar la aplicación. Consulta el README del microservicio para instrucciones de cómo levantarlo con Docker.

---

## 📦 Build de Producción

```bash
npm run build
```

Los archivos optimizados se generarán en la carpeta `dist/`.

Para previsualizar el build de producción localmente:

```bash
npm run preview
```

---

## 🧩 Características

- **Carga de archivos por chunks**: El archivo se divide en fragmentos de ~512 KB para garantizar una subida confiable sin corrupción de datos.
- **Deduplicación por hash**: Se calcula un hash SHA-256 del archivo antes de subir, evitando procesar duplicados.
- **Progreso en tiempo real**: Utiliza **Server-Sent Events (SSE)** para mostrar el porcentaje de filas procesadas sin necesidad de polling.
- **Historial de archivos**: Panel que lista todos los archivos cargados con su estado actual (`PROCESSING`, `COMPLETED`, `FAILED`).
- **Detalle de errores**: Modal con tabla de errores de validación por fila, accessible en cualquier momento durante o después del procesamiento.

---

## 🗂️ Estructura de Carpetas Relevante

```
src/
├── api/
│   └── fileApi.ts          # Todas las llamadas al backend (chunking, SSE, errores)
├── components/
│   ├── FileUploader.tsx     # Zona de drag & drop
│   ├── UploadProgress.tsx   # Barra de progreso de carga
│   ├── ProcessingStatus.tsx # Barra de progreso del worker
│   ├── SummaryPanel.tsx     # Resumen generado por IA
│   ├── ErrorClassification.tsx # Clasificación IA de errores
│   ├── FileList.tsx         # Tabla de historial de archivos
│   └── ErrorsModal.tsx      # Modal de detalle de errores por fila
├── hooks/
│   ├── useFileProcessing.ts # Lógica principal del flujo de carga
│   ├── useFileDrop.ts       # Lógica de drag & drop
│   └── useErrorClassification.ts
└── App.tsx                  # Orquestador de pasos del flujo
```

---

## 🔗 Endpoints Backend Utilizados

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/v1/files/upload/init` | Inicia sesión de carga con hash y total de chunks |
| `POST` | `/v1/files/upload/:id/chunk` | Sube un fragmento en Base64 |
| `POST` | `/v1/files/upload/:id/complete` | Ensambla el archivo e inicia el procesamiento |
| `GET` | `/v1/files/:id/progress` | Stream SSE de progreso del worker |
| `GET` | `/v1/files/:id/errors` | Lista de errores de validación por fila |
| `GET` | `/v1/files` | Historial de todos los archivos cargados |
