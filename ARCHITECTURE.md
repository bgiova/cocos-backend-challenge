# Backend Challenge - Architecture

## Objetivo

Desarrollar una solución profesional para el Backend Challenge de Cocos Capital.

El objetivo NO es construir una arquitectura enterprise.

El objetivo NO es hacer un CRUD simple.

Buscamos un equilibrio entre simplicidad, mantenibilidad y buenas prácticas.

---

# Stack

- Node.js 22
- NestJS 11
- TypeScript
- Prisma 6
- PostgreSQL
- pnpm

---

# Estado del proyecto

Infraestructura finalizada.

Implementado:

- NestJS bootstrap
- Prisma
- PrismaModule
- PrismaService
- ValidationPipe global
- Health endpoint
- PostgreSQL
- Primer commit realizado

La infraestructura se considera cerrada.

No modificarla salvo necesidad real.

---

# Arquitectura

```
src/

common/

prisma/

instruments/

orders/

portfolio/
```

Cada módulo contiene:

```
controller
service
repository
module
dto
```

---

# Responsabilidades

## Controller

Responsable únicamente de HTTP.

Debe:

- recibir requests
- devolver responses
- validar DTOs
- invocar Services

Nunca contiene reglas de negocio.

---

## Service

Responsable de implementar casos de uso.

Puede:

- aplicar reglas
- coordinar repositories
- reutilizar lógica

Nunca accede directamente a Prisma.

---

## Repository

Responsable del acceso a datos.

Toda interacción con Prisma pasa por esta capa.

No contiene reglas de negocio.

---

# Repository Pattern

Utilizamos Repository porque:

- encapsula Prisma
- evita consultas repetidas
- facilita reutilización
- desacopla la persistencia

No crear métodos "por las dudas".

Cada método debe existir porque un caso de uso lo necesita.

---

# DTOs

Todos los endpoints utilizan DTOs.

Se usa:

- class-validator
- class-transformer

No utilizar objetos any.

---

# Portfolio

No crear PortfolioAssembler inicialmente.

Implementar PortfolioService.

Extraer un assembler únicamente cuando realmente aparezca una segunda responsabilidad.

---

# Prisma

Los Services nunca importan PrismaClient.

Únicamente Repository utiliza PrismaService.

---

# Base de datos

Utilizar el modelo entregado por el challenge.

No modificar tablas salvo necesidad técnica importante.

Toda modificación debe documentarse.

---

# Orden de implementación

1. Infrastructure ✅
2. Health ✅
3. Instruments
4. Orders
5. Portfolio
6. Tests
7. Refactor

---

# Convenciones

Priorizar:

- simplicidad
- claridad
- bajo acoplamiento
- código legible

Evitar:

- CQRS
- Event Bus
- DDD
- Factories
- Interfaces innecesarias
- Arquitecturas excesivamente complejas

Cada nueva abstracción debe justificar el valor que aporta.

---

# ADR

## ADR-001

Repository Pattern.

Estado:

Aceptado.

---

## ADR-002

PortfolioAssembler no se implementa inicialmente.

Estado:

Aceptado.

---

## ADR-003

No modificar el modelo de datos del challenge salvo necesidad.

Estado:

Aceptado.

---

## ADR-004

Implementación incremental.

Infrastructure → Health → Instruments → Orders → Portfolio.

Estado:

Aceptado.
