# Proyecto Seguimiento DHL - Full Stack .NET + React

Sistema full-stack para cotizar envíos, crear envíos con etiqueta y hacer tracking usando DHL Express (MyDHL API).

## Estructura del proyecto

```
proyectoSeguimiento/
├── backend/DhlApi/          # .NET 8 Web API
├── frontend/dhl-app/        # React + TypeScript + Vite
└── ProyectoSeguimiento.sln  # Solución .NET
```

## Backend (.NET 8 Web API)

### Tecnologías
- ASP.NET Core 8
- Entity Framework Core con SQL Server
- HttpClient + Polly (retry/circuit breaker)
- FluentValidation
- Swagger/OpenAPI

### Configuración

#### Variables de entorno requeridas:
```bash
# DHL API Configuration
Dhl__ApiBaseUrl=https://api-mock.dhl.com/mydhlapi
Dhl__ApiKey=YOUR_DHL_API_KEY
Dhl__AccountNumber=YOUR_DHL_ACCOUNT_NUMBER

# Database
ConnectionStrings__DefaultConnection=Server=(localdb)\MSSQLLocalDB;Database=ProyectoSeguimientoDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True
```

#### Ejecutar backend:
```bash
cd backend/DhlApi
dotnet run
```

### Endpoints disponibles

- `POST /api/rates/quote` - Cotizar envío
- `POST /api/shipments` - Crear envío
- `GET /api/shipments/{trackingNumber}` - Detalle del envío
- `GET /api/shipments/{trackingNumber}/label` - Descargar etiqueta PDF
- `GET /api/tracking/{trackingNumber}` - Consultar tracking
- `GET /api/history/rates` - Historial de cotizaciones
- `GET /api/history/shipments` - Historial de envíos

## Frontend (React + TypeScript)

### Tecnologías
- Vite + React 19 + TypeScript
- React Router DOM
- TanStack React Query
- React Hook Form + Zod
- Tailwind CSS + shadcn/ui
- Framer Motion
- Axios

### Configuración

#### Variables de entorno:
```bash
VITE_API_BASE_URL=http://localhost:5107
```

#### Ejecutar frontend:
```bash
cd frontend/dhl-app
npm install
npm run dev
```

### Páginas disponibles
- `/rates` - Cotizar envíos
- `/shipment` - Crear envío (stepper por pasos)
- `/tracking` - Consultar tracking
- `/history` - Historial de cotizaciones y envíos

## Configuración para desarrollo

### 1. Backend
```bash
cd backend/DhlApi
dotnet restore
dotnet ef database update
dotnet run
```

### 2. Frontend
```bash
cd frontend/dhl-app
npm install
npm run dev
```

### 3. Configurar DHL API Keys
1. Obtener credenciales de MyDHL API
2. Configurar variables de entorno en `launchSettings.json` o como variables del sistema
3. Reiniciar el backend

## Funcionalidades

### ✅ Implementado
- Cotizaciones con persistencia
- Creación de envíos
- Tracking con timeline
- Historial con filtros básicos
- UI responsive con tema DHL
- Validaciones de formularios
- Manejo de errores
- Logging sanitizado

### 🔄 Pendiente (requiere API Keys)
- Integración real con MyDHL API
- Mapeo completo de payloads DHL
- Descarga real de etiquetas PDF
- Webhooks de tracking (opcional)

## Estructura de base de datos

### Entidades
- `RateQuote` - Cotizaciones guardadas
- `Shipment` - Envíos creados
- `TrackingEvent` - Eventos de tracking

### Migraciones
```bash
cd backend/DhlApi
dotnet ef migrations add [NombreMigracion]
dotnet ef database update
```

## Despliegue

### Backend
- Configurar connection string de SQL Server
- Configurar variables de entorno de DHL
- Publicar con `dotnet publish`

### Frontend
```bash
cd frontend/dhl-app
npm run build
# Servir carpeta dist/ con servidor web
```

## Desarrollo

### Agregar nuevos componentes UI
```bash
cd frontend/dhl-app
npx shadcn@latest add [component-name]
```

### Tests (próximo)
- Backend: xUnit + Moq
- Frontend: Vitest + React Testing Library

---

**Autor:** Sistema de seguimiento DHL Express
**Versión:** 1.0.0
