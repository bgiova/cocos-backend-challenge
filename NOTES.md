# Development Notes

Este archivo documenta decisiones funcionales, hallazgos y pendientes.

No describe arquitectura.

Describe el funcionamiento del challenge.

---

# Base de datos

Tablas disponibles:

- users
- instruments
- orders
- marketdata

Se utiliza exactamente el esquema entregado por el challenge.

---

# Instruments

Pendiente.

Debe permitir búsqueda por:

- ticker
- nombre

---

# Orders

Pendiente.

Debe soportar:

- BUY
- SELL

Tipos:

- MARKET
- LIMIT

Reglas importantes:

- MARKET → FILLED
- LIMIT → NEW

Validar fondos disponibles.

Validar acciones disponibles.

Guardar órdenes rechazadas como REJECTED.

---

# Portfolio

Pendiente.

Debe calcular:

- cash disponible
- posiciones
- valor total
- rendimiento

Toda la información se calcula utilizando órdenes ejecutadas (FILLED) y la tabla marketdata.

---

# Tests

El challenge exige al menos un test funcional para enviar órdenes.

No se implementarán al principio.

Se desarrollarán cuando Orders esté terminado.

---

# Pendientes

- Revisar índices de Prisma.
- Analizar consultas del portfolio.
- Revisar posibles optimizaciones.
- Documentar decisiones finales.
