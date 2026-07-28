# Cocos Capital - Backend Challenge

Solución del Backend Challenge de Cocos Capital desarrollada con **NestJS**, **TypeScript**, **Prisma ORM** y **PostgreSQL**.

El proyecto implementa una API REST para la consulta de instrumentos financieros, creación de órdenes de compra y venta, y reconstrucción del portfolio de un usuario respetando las reglas de negocio definidas en el challenge.

## Quick Start

```bash
docker compose up -d

pnpm install

cp .env.example .env

pnpm prisma generate

pnpm db:setup

pnpm start:dev
```

API:

```text
http://localhost:3000
```

Swagger:

```text
http://localhost:3000/api
```

---

# Funcionalidades

La solución implementa los requerimientos principales del desafío:

- ✅ Búsqueda de instrumentos por ticker o nombre.
- ✅ Creación de órdenes BUY y SELL.
- ✅ Soporte para órdenes MARKET y LIMIT.
- ✅ Validación de reglas de negocio.
- ✅ Reconstrucción dinámica del portfolio.
- ✅ Cálculo de costo promedio (Weighted Average Cost).
- ✅ Cálculo de rendimiento total y rendimiento diario.
- ✅ Documentación interactiva con Swagger.
- ✅ Tests End-to-End.
- ✅ Colección de Postman.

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

# Requisitos

- Node.js 22 o superior
- pnpm
- Docker
- Docker Compose

---

# Instalación

## 1. Clonar el repositorio

```bash
git clone <repository-url>

cd cocos-challenge
```

## 2. Instalar dependencias

```bash
pnpm install
```

## 3. Configurar variables de entorno

Copiar el archivo de ejemplo:

```bash
cp .env.example .env
```

> En Windows también puede realizarse copiando manualmente `.env.example` como `.env`.

---

## 4. Levantar PostgreSQL

```bash
docker compose up -d
```

El contenedor crea automáticamente dos bases de datos:

- `cocos`
- `cocos_test`

La aplicación utiliza `cocos` como base de desarrollo, mientras que las pruebas End-to-End utilizan `cocos_test`.

---

## 5. Generar Prisma Client

```bash
pnpm prisma generate
```

---

## 6. Inicializar las bases de datos

El proyecto incluye un conjunto de datos de ejemplo ubicado en:

```text
prisma/seed.sql
```

Para preparar completamente el entorno de desarrollo y pruebas ejecutar:

```bash
pnpm db:setup
```

Este comando:

- Ejecuta las migraciones sobre `cocos`.
- Carga los datos iniciales en `cocos`.
- Ejecuta las migraciones sobre `cocos_test`.
- Carga los mismos datos iniciales en `cocos_test`.

Los datos iniciales incluidos en prisma/seed.sql permiten probar inmediatamente todas las funcionalidades implementadas por la API.

---

## 7. Ejecutar la aplicación

```bash
pnpm start:dev
```

La API estará disponible en:

```text
http://localhost:3000
```

---

# Documentación

Una vez iniciada la aplicación, la documentación interactiva estará disponible en:

```text
http://localhost:3000/api
```

La documentación incluye:

- Endpoints
- Parámetros
- DTOs
- Modelos de respuesta
- Ejemplos
- Códigos HTTP

---

# Colección de Postman

El repositorio incluye una colección lista para importar.

Configurar únicamente la variable:

```text
baseUrl=http://localhost:3000
```

Incluye ejemplos para:

- Health
- Instrument Search
- Orders
- Portfolio

---

# Tests

Las pruebas End-to-End utilizan la base de datos `cocos_test`, completamente independiente de la utilizada por la aplicación (`cocos`).

Una vez inicializadas ambas bases mediante:

```bash
pnpm db:setup
```

Los tests pueden ejecutarse con:

```bash
pnpm test:e2e
```

Antes de la entrega se verificó correctamente la ejecución de:

```bash
pnpm db:setup

pnpm format

pnpm lint

pnpm build

pnpm test:e2e
```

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

- **Controllers** reciben las solicitudes HTTP, validan la entrada y exponen la API.
- **Services** implementan la lógica de negocio y los casos de uso.
- **Repositories** encapsulan completamente el acceso a datos mediante Prisma.
- **DTOs** definen y validan los contratos de entrada y salida.

Esta separación reduce el acoplamiento entre capas y facilita el mantenimiento, la evolución del proyecto y las pruebas.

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

Cada módulo contiene sus propios controladores, servicios, repositorios y DTOs, manteniendo una organización basada en dominio funcional.

---

# Decisiones de Diseño

Durante el desarrollo se priorizó una solución simple, mantenible y alineada con los requerimientos del challenge, evitando incorporar complejidad innecesaria.

Las principales decisiones de diseño fueron las siguientes.

---

## Arquitectura Modular

La aplicación se divide en módulos independientes siguiendo la estructura propuesta por NestJS.

Cada módulo encapsula una única responsabilidad:

- Health
- Instruments
- Orders
- Portfolio

Esta organización facilita el mantenimiento y reduce el acoplamiento entre funcionalidades.

---

## Modelo de Datos

Se mantuvo la estructura del modelo propuesta por el challenge, realizando únicamente una adaptación de nomenclatura en el enum `InstrumentType`, reemplazando los valores `ACCIONES` y `MONEDA` por `STOCK` y `CURRENCY` respectivamente.

Este cambio no modifica el comportamiento funcional de la aplicación y busca mantener una nomenclatura consistente con el resto del dominio implementado.

---

## Repository Pattern

Toda la interacción con la base de datos se realiza mediante una capa de repositorios.

Los servicios nunca acceden directamente a Prisma, delegando las operaciones de persistencia a su correspondiente Repository.

Este enfoque aporta:

- Separación de responsabilidades.
- Reutilización de consultas.
- Menor acoplamiento con la tecnología de persistencia.
- Mayor facilidad para realizar cambios futuros.

---

## Validación

Toda la validación de entrada se implementa mediante DTOs utilizando:

- class-validator
- class-transformer
- ValidationPipe global

Esto garantiza que únicamente datos válidos ingresen a la lógica de negocio.

Los mismos DTOs son utilizados por Swagger para generar automáticamente la documentación de la API.

---

## Portfolio como dato derivado

El portfolio no se almacena como una entidad persistente.

Cada consulta reconstruye el estado actual del usuario utilizando exclusivamente el historial de órdenes ejecutadas (`FILLED`) junto con la información de mercado disponible.

Este enfoque evita mantener información duplicada y garantiza consistencia entre las órdenes y el estado del portfolio.

---

## Weighted Average Cost

Para calcular el costo de cada posición se implementó el método **Weighted Average Cost (WAC)**.

Cada posición mantiene internamente:

- Cantidad de acciones.
- Capital invertido.

Las compras incrementan ambas variables mientras que las ventas reducen únicamente el costo promedio correspondiente a las acciones vendidas.

Esto permite calcular correctamente:

- Average Cost
- Market Value
- Total Performance

sin necesidad de persistir información adicional.

---

## Cálculo del Portfolio

Para cada posición abierta se calcula dinámicamente:

- Cantidad de acciones.
- Precio promedio de compra (Average Cost).
- Precio actual.
- Valor de mercado (Market Value).
- Rendimiento total (Performance).
- Rendimiento diario (Daily Performance).

Además, para el portfolio completo se calcula:

- Available Cash.
- Invested Value.
- Total Portfolio Value.

Todos estos valores se obtienen reconstruyendo el estado del usuario a partir de las órdenes ejecutadas y la información de mercado disponible.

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
- Las órdenes LIMIT permanecen pendientes (`NEW`).
- Las compras sin fondos suficientes se registran como `REJECTED`.
- Las ventas sin tenencias suficientes se registran como `REJECTED`.

De esta forma se preserva el historial completo de operaciones, incluso cuando una orden no puede ejecutarse.

---

## Reglas de Negocio

Antes de registrar una orden se realizan las validaciones correspondientes.

### BUY

Se verifica que el usuario disponga del efectivo suficiente para realizar la compra.

### SELL

Se verifica que el usuario posea la cantidad de acciones que intenta vender.

Cuando alguna validación falla, la orden igualmente se registra con estado `REJECTED`, permitiendo conservar el historial completo de intentos de operación.

---

## Precio de Mercado

Las órdenes MARKET utilizan el último precio de cierre (`close`) registrado para el instrumento.

Las órdenes LIMIT almacenan el precio indicado por el usuario y permanecen pendientes de ejecución.

No se implementa un motor de matching ya que dicho comportamiento se encuentra explícitamente fuera del alcance del challenge.

# Funcionalidades Implementadas

## Instrument Search

Permite buscar instrumentos financieros utilizando ticker y/o nombre.

El endpoint soporta:

- Búsqueda parcial por ticker.
- Búsqueda parcial por nombre.
- Paginación mediante `page` y `limit`.

---

## Orders

Permite registrar órdenes de compra y venta soportando:

- MARKET
- LIMIT

Durante la creación de una orden se validan las reglas de negocio correspondientes y se asigna automáticamente el estado inicial de la orden según su tipo y resultado.

---

## Portfolio

Permite consultar el estado actual del portfolio de un usuario.

La respuesta incluye:

- Available Cash.
- Invested Value.
- Total Portfolio Value.
- Posiciones abiertas.
- Average Cost.
- Market Value.
- Total Performance.
- Daily Performance.

Toda la información es calculada dinámicamente a partir de las órdenes ejecutadas y la información de mercado.

---

# Testing

El proyecto incluye pruebas End-to-End utilizando Jest y Supertest.

Los tests verifican el comportamiento completo de la aplicación, incluyendo:

- Consulta de instrumentos.
- Creación de órdenes MARKET.
- Creación de órdenes LIMIT.
- Validación de reglas de negocio.
- Rechazo de operaciones inválidas.
- Reconstrucción correcta del portfolio.

Las pruebas utilizan la base de datos `cocos_test`, configurada mediante `.env.test` e inicializada con el mismo conjunto de datos de ejemplo que la base de desarrollo (`cocos`). Esto permite ejecutar los tests sin afectar el entorno de desarrollo y garantiza resultados consistentes.

---

# Decisiones de Alcance

Con el objetivo de mantener el foco en los requerimientos del challenge, algunas funcionalidades fueron deliberadamente excluidas.

Entre ellas:

- Autenticación y autorización.
- Motor de ejecución de órdenes LIMIT.
- Cancelación de órdenes.
- WebSockets.
- Caché.
- Rate Limiting.
- Observabilidad.
- Procesamiento asíncrono mediante colas.
- Eventos de dominio.

Estas funcionalidades formarían parte de una evolución natural del proyecto en un entorno de producción.

---

# Posibles Mejoras

En un escenario de producción podrían incorporarse mejoras como:

- Autenticación y autorización.
- Motor de matching para órdenes LIMIT.
- Cancelación de órdenes pendientes.
- Optimistic Locking para escenarios concurrentes.
- Caché mediante Redis.
- Procesamiento asíncrono utilizando colas.
- Arquitectura orientada a eventos.
- WebSockets para actualización de precios en tiempo real.
- Rate Limiting.
- Logs estructurados.
- Métricas y monitoreo.
- Distributed Tracing.
- Metadata de paginación en los endpoints de consulta.
- Optimización de consultas para grandes volúmenes de datos.

---

# Supuestos

Durante la implementación se asumieron las siguientes condiciones:

- El portfolio se calcula exclusivamente a partir de órdenes con estado `FILLED`.
- Las órdenes MARKET utilizan el último precio de cierre disponible para el instrumento.
- Las órdenes LIMIT permanecen en estado `NEW` hasta que sean ejecutadas por un motor de matching (no implementado).
- El portfolio se reconstruye dinámicamente en cada consulta y no se almacena como una entidad persistente.
- La información de mercado se considera consistente durante el procesamiento de cada request.

---

# Consideraciones Finales

Durante el desarrollo se priorizaron los siguientes objetivos:

- Código simple y mantenible.
- Separación clara de responsabilidades.
- Validación de reglas de negocio.
- Consistencia de los datos.
- Documentación completa.
- Facilidad para ejecutar y probar el proyecto.

El resultado es una solución alineada con los requerimientos del challenge, diseñada para ser fácilmente extensible y servir como una base sólida para futuras funcionalidades.
