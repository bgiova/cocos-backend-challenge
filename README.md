# Cocos Capital - Backend Challenge

Solución del Backend Challenge de Cocos Capital desarrollada con **NestJS**, **TypeScript**, **Prisma ORM** y **PostgreSQL**.

El proyecto implementa una API REST para la gestión de instrumentos financieros, envío de órdenes de compra y venta, y consulta del portfolio de un usuario, respetando las reglas de negocio definidas en el challenge.

## Objetivos

La solución implementa los requerimientos obligatorios del challenge:

- ✅ Búsqueda de instrumentos por ticker o nombre.
- ✅ Creación de órdenes BUY y SELL.
- ✅ Soporte para órdenes MARKET y LIMIT.
- ✅ Cálculo del portfolio del usuario.
- ✅ Validación de reglas de negocio.
- ✅ Documentación con Swagger.
- ✅ Tests End-to-End.
- ✅ Colección de Postman para probar la API.

---

# Stack Tecnológico

| Tecnología       | Uso                     |
| ---------------- | ----------------------- |
| NestJS 11        | Framework Backend       |
| TypeScript       | Lenguaje principal      |
| Prisma ORM       | Acceso a datos          |
| PostgreSQL       | Base de datos           |
| Swagger          | Documentación de la API |
| Jest + Supertest | Tests End-to-End        |
| pnpm             | Gestión de dependencias |

---

# Arquitectura

El proyecto sigue una arquitectura modular basada en la separación de responsabilidades propuesta por NestJS.

```text
                HTTP
                  │
                  ▼
            Controllers
                  │
                  ▼
             Services
                  │
                  ▼
          Repositories
                  │
                  ▼
             Prisma ORM
                  │
                  ▼
             PostgreSQL
```

Cada capa posee una única responsabilidad:

- **Controllers** reciben las solicitudes HTTP y validan la entrada.
- **Services** implementan los casos de uso y las reglas de negocio.
- **Repositories** encapsulan completamente el acceso a la base de datos mediante Prisma.
- **DTOs** validan y documentan los contratos de entrada y salida.

Esta separación facilita el mantenimiento, las pruebas y la evolución del sistema. La arquitectura sigue el patrón Repository definido durante el diseño del proyecto.

---

# Estructura del Proyecto

```text
src
├── common
│   ├── constants
│   ├── dto
│   └── prisma
│
├── health
│
├── instruments
│   ├── dto
│   └── types
│
├── orders
│   ├── dto
│   └── interfaces
│
├── portfolio
│   ├── dto
│   └── interfaces
│
├── app.module.ts
└── main.ts
```

La organización del proyecto refleja una separación por dominio funcional, donde cada módulo contiene sus propios controladores, servicios, repositorios y modelos de datos.

---

# Funcionalidades Implementadas

## Instrumentos

Permite buscar instrumentos financieros utilizando ticker y/o nombre mediante filtros y paginación.

---

## Órdenes

Permite crear órdenes de compra y venta soportando:

- MARKET
- LIMIT

Se validan las reglas de negocio antes de persistir la orden, incluyendo disponibilidad de efectivo y tenencia de acciones.

---

## Portfolio

Obtiene el estado actual de la cuenta de un usuario incluyendo:

- Dinero disponible.
- Posiciones abiertas.
- Cantidad de acciones.
- Valor de mercado.
- Rendimiento por posición.
- Valor total del portfolio.

Toda la información se calcula utilizando las órdenes ejecutadas (`FILLED`) y la información de mercado disponible, tal como lo define el challenge.

# Decisiones de Diseño

Durante el desarrollo se priorizó una solución simple, mantenible y alineada con los requerimientos del challenge, evitando introducir complejidad innecesaria.

Las principales decisiones fueron las siguientes.

---

## Arquitectura Modular

La aplicación se divide en módulos independientes siguiendo la estructura propuesta por NestJS.

Cada módulo encapsula una responsabilidad específica:

- Health
- Instruments
- Orders
- Portfolio

Esto reduce el acoplamiento entre funcionalidades y facilita la evolución del proyecto.

---

## Repository Pattern

Se implementó una capa de repositorios para desacoplar la lógica de negocio del acceso a datos.

Los servicios nunca interactúan directamente con Prisma; toda operación sobre la base de datos se realiza a través de su correspondiente Repository.

Este enfoque aporta:

- Separación de responsabilidades.
- Reutilización de consultas.
- Mayor facilidad para realizar cambios en la capa de persistencia.
- Mejor testabilidad.

---

## Validación

Toda la validación de entrada se realiza mediante DTOs utilizando:

- class-validator
- class-transformer
- ValidationPipe global

De esta forma, los datos inválidos son rechazados antes de ingresar a la lógica de negocio.

Además, Swagger utiliza los mismos DTOs para documentar automáticamente la API.

---

## Transacciones

La creación de órdenes se ejecuta dentro de una transacción de base de datos.

Esto garantiza que todas las operaciones asociadas a una orden se completen de forma atómica.

Si alguna validación falla, la operación completa se revierte evitando estados inconsistentes.

---

## Cálculo del Portfolio

El portfolio no se almacena como una entidad independiente.

Cada consulta reconstruye el estado actual utilizando el historial de órdenes ejecutadas (`FILLED`) junto con la información de mercado.

Este enfoque evita mantener datos duplicados y garantiza consistencia entre las órdenes y el portfolio.

Para cada instrumento se calcula:

- Cantidad de acciones.
- Precio promedio de compra.
- Valor de mercado.
- Ganancia/Pérdida.
- Rendimiento porcentual.

También se calcula el efectivo disponible del usuario.

---

## Estados de una Orden

La implementación respeta los estados definidos por el challenge.

| Estado    | Descripción                           |
| --------- | ------------------------------------- |
| NEW       | Orden pendiente de ejecución          |
| FILLED    | Orden ejecutada                       |
| REJECTED  | Orden rechazada por reglas de negocio |
| CANCELLED | Orden cancelada                       |

Las reglas implementadas son:

- Las órdenes MARKET se ejecutan inmediatamente (`FILLED`).
- Las órdenes LIMIT quedan pendientes (`NEW`).
- Una compra sin fondos suficientes se registra como `REJECTED`.
- Una venta sin acciones suficientes se registra como `REJECTED`.

---

## Reglas de Negocio

Antes de crear una orden se realizan distintas validaciones.

### BUY

Se verifica que el usuario disponga del efectivo suficiente para realizar la compra.

### SELL

Se verifica que el usuario posea la cantidad de acciones que intenta vender.

En ambos casos, cuando la validación falla, la orden igualmente se registra con estado `REJECTED`, manteniendo el historial completo de operaciones.

---

## Precio de Mercado

Para las órdenes MARKET se utiliza el último precio disponible (`close`) registrado en la tabla `marketdata`.

Las órdenes LIMIT almacenan el precio indicado por el usuario y permanecen pendientes de ejecución.

No se implementa un motor de matching, ya que el challenge explícitamente indica que no es necesario simular el mercado.

---

## Documentación

La API se encuentra documentada mediante Swagger.

Los endpoints, parámetros, DTOs y respuestas pueden explorarse desde:

```text
http://localhost:3000/api
```

---

## Testing

Se implementaron pruebas End-to-End para validar el comportamiento completo de la aplicación.

Los tests verifican:

- Creación exitosa de órdenes.
- Rechazo de órdenes inválidas.
- Actualización correcta del portfolio.
- Integración entre controladores, servicios, repositorios y base de datos.

Además, el proyecto utiliza una base de datos independiente para testing (`.env.test`), evitando afectar el entorno de desarrollo.

---

# Decisiones de Alcance

Con el objetivo de mantener el foco en los requerimientos principales del challenge, algunas funcionalidades fueron deliberadamente excluidas.

Entre ellas:

- Autenticación y autorización.
- Motor de ejecución de órdenes LIMIT.
- WebSockets.
- Cache.
- Rate Limiting.
- Observabilidad.
- Procesamiento asíncrono mediante colas.
- Eventos de dominio.

Estas funcionalidades serían una evolución natural en un entorno de producción, pero exceden el alcance del desafío.

# Cómo ejecutar el proyecto

## Prerrequisitos

Antes de comenzar es necesario contar con:

- Node.js 22 o superior
- pnpm
- PostgreSQL

---

## Instalación

Instalar las dependencias:

```bash
pnpm install
```

---

## Configuración

El proyecto utiliza dos archivos de configuración independientes.

### Desarrollo

```text
.env
```

### Testing

```text
.env.test
```

Ambos archivos deben definir la variable:

```env
DATABASE_URL="postgresql://..."
```

Esto permite ejecutar los tests sin afectar la base de datos de desarrollo.

---

## Generar Prisma Client

```bash
pnpm prisma generate
```

---

## Ejecutar migraciones

Durante el desarrollo:

```bash
pnpm prisma migrate dev
```

En producción:

```bash
pnpm prisma migrate deploy
```

---

## Iniciar la aplicación

```bash
pnpm start:dev
```

La API quedará disponible en:

```text
http://localhost:3000
```

---

# Documentación

La documentación interactiva está disponible mediante Swagger.

```text
http://localhost:3000/api
```

Swagger documenta automáticamente:

- Endpoints
- Parámetros
- DTOs
- Modelos de respuesta
- Códigos de estado

---

# Tests

Ejecutar las pruebas End-to-End:

```bash
pnpm test:e2e
```

Los tests utilizan la configuración de `.env.test`, ejecutándose sobre una base de datos independiente.

Antes de entregar el proyecto también se verificó:

```bash
pnpm format
pnpm lint
pnpm test:e2e
```

Todos los comandos finalizaron correctamente.

---

# Colección de Postman

El repositorio incluye una colección de Postman con ejemplos listos para ejecutar.

Incluye los siguientes endpoints:

- Health
- Búsqueda de instrumentos
- Creación de órdenes MARKET
- Creación de órdenes LIMIT
- Consulta de portfolio

Solo es necesario importar el archivo:

```text
Cocos Backend Challenge.postman_collection.json
```

y configurar la variable:

```text
baseUrl = http://localhost:3000
```

---

# Posibles Mejoras

En un entorno de producción podrían incorporarse las siguientes funcionalidades:

- Autenticación y autorización.
- Motor de ejecución para órdenes LIMIT.
- Cancelación de órdenes.
- Caché mediante Redis.
- Procesamiento asíncrono utilizando colas.
- WebSockets para actualización de precios en tiempo real.
- Rate Limiting.
- Observabilidad (logs, métricas y trazas).
- Paginación adicional en endpoints de consulta.
- Optimización de consultas para grandes volúmenes de datos.

---

# Consideraciones

Durante el desarrollo se priorizaron los siguientes objetivos:

- Código claro y mantenible.
- Separación de responsabilidades.
- Consistencia transaccional.
- Validación de reglas de negocio.
- Documentación completa.
- Facilidad para realizar pruebas.

El objetivo fue construir una solución simple, robusta y fácilmente extensible, manteniendo el alcance definido por el challenge.

---
