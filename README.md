<div align="center">

# VeilPaste

**Sanitizador de logs, PII y secretos enfocado en privacidad — 100% en el navegador, sin subidas al servidor.**

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-indigo.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Listo-blue.svg)](https://www.typescriptlang.org/)
[![Privacidad](https://img.shields.io/badge/Privacidad-100%25%20Local-emerald.svg)](#arquitectura-de-privacidad)

</div>

---

## ¿Por qué VeilPaste?

Cada día, desarrolladores, ingenieros de soporte y analistas pegan **stack traces, payloads JSON, fragmentos de `.env` y tickets de clientes** en Slack, GitHub Issues, Jira o asistentes de IA. Al hacerlo, se arriesgan a filtrar claves de API, JWTs, URIs de bases de datos, correos de clientes, tarjetas de crédito o direcciones IP internas.

Las herramientas de redacción genéricas lo reemplazan todo con `***`, destruyendo el contexto necesario para depurar. **VeilPaste** resuelve ambos problemas:

- **Tokenización consistente (`[EMAIL_1]`, `[IP_1]`, `[API_KEY_1]`):** Preserva las relaciones entre logs y payloads para que el diagnóstico siga teniendo sentido.
- **100% Local y sin conexión:** Todo se ejecuta en tu navegador. Sin peticiones de red, sin telemetría, sin cuentas necesarias.
- **Desenmascarado reversible:** Pega de vuelta la respuesta de un compañero o de una IA con referencias a `[EMAIL_1]` y restaura los valores originales localmente con un clic.

---

## Características principales

- **Más de 17 detectores integrados:** Claves de AWS (`AKIA...`), tokens de GitHub (`ghp_`, `github_pat_`), claves de Stripe, tokens de Slack, claves de API `sk-`, claves privadas PEM, JWTs, URIs de bases de datos, secretos en query strings de URLs, asignaciones de secretos en `.env`, emails, IPv4/IPv6, números de teléfono, IBANs, UUIDs y números de tarjeta de crédito **validados con el algoritmo de Luhn**.
- **Detector de entropía Shannon opcional:** Detecta secretos desconocidos de alta entropía que no coinciden con prefijos conocidos.
- **Tres modos de enmascarado:**
  - **Tokens:** `[EMAIL_1]` (consistente y reversible)
  - **Sintético:** `user1@example.test`, `192.0.2.27` (valores de documentación RFC reservados)
  - **Redactar:** `••••••••`
- **Inspector interactivo y lista blanca:** Revisa cada entidad detectada, alterna la visibilidad de los valores para mayor discreción, o haz clic en **Permitir** para ignorar falsos positivos.
- **Reglas de Regex personalizadas:** Añade, prueba y persiste tus propios patrones (p. ej., `CUST-\d{6}`) con comprobaciones de seguridad integradas contra ReDoS y coincidencias vacías.
- **Importar / Exportar y persistencia:** Arrastra y suelta archivos `.txt`, `.log`, `.json`, `.env` o `.csv`; exporta la salida sanitizada; importa/exporta configuraciones de reglas como JSON; las preferencias se guardan en `localStorage`.
- **UX moderna estilo SaaS:** Modo claro y oscuro, diseño responsive (móvil, tablet y escritorio), atajo de teclado (`Ctrl+Enter` / `Cmd+Enter` para copiar) y controles accesibles según WCAG.

---

## Capturas de pantalla

> Para obtener capturas actualizadas para tu fork o notas de versión:
> 1. Ejecuta `npm run dev` y abre `http://localhost:5173`.
> 2. Haz clic en **Muestras → API Error & Stack Trace** para cargar datos de prueba realistas.
> 3. Captura las vistas en modo claro y oscuro usando las DevTools del navegador (`Ctrl+Shift+P` → *Capturar captura de pantalla de tamaño completo*) y guárdalas en `docs/screenshots/`.

---

## Cómo empezar

### Requisitos previos

- **Node.js** 20+ y **npm** 10+

### Instalación

```bash
git clone https://github.com/abelbm02/VeilPaste.git
cd VeilPaste
npm install
```

### Ejecución en local

```bash
# Iniciar el servidor de desarrollo
npm run dev

# Ejecutar los tests unitarios
npx vitest run

# Verificar tipos y construir para producción
npm run build

# Previsualizar el build de producción
npm run preview
```

---

## Stack tecnológico

| Herramienta | Uso |
|-------------|-----|
| [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) | Framework de UI con tipado estricto |
| [Vite](https://vite.dev/) | Build tool ultrarrápido |
| [Tailwind CSS v4](https://tailwindcss.com/) | Estilos utility-first |
| [Lucide React](https://lucide.dev/) | Iconografía consistente |
| [Vitest](https://vitest.dev/) | Tests unitarios del motor de sanitización |

---

## Estructura del proyecto

```text
├── src/
│   ├── components/
│   │   ├── DetectionsPanel.tsx   # Inspector de entidades y acciones de lista blanca
│   │   ├── Header.tsx            # Navegación, badge de privacidad y toggle de tema
│   │   ├── HighlightedOutput.tsx # Vista previa sanitizada con colores por categoría
│   │   ├── MaskingToolbar.tsx    # Selector de modo, muestras e importación de archivos
│   │   ├── RulesModal.tsx        # Reglas built-in, regex personalizado y config I/O
│   │   └── UnmaskView.tsx        # Espacio de trabajo para restaurar tokens reversibles
│   ├── data/
│   │   ├── rules.ts              # 17+ reglas de detección de secretos y PII
│   │   └── samples.ts            # 3 payloads de muestra realistas con 1 clic
│   ├── engine/
│   │   ├── sanitizer.ts          # Motor principal: detección, overlaps y enmascarado
│   │   └── sanitizer.test.ts     # Suite de tests unitarios con Vitest
│   ├── types/
│   │   └── sanitizer.ts          # Tipos TypeScript del dominio
│   ├── utils/
│   │   ├── storage.ts            # Persistencia en localStorage e importador de config
│   │   └── validators.ts         # Verificación Luhn, entropía Shannon y regex seguro
│   ├── App.tsx                   # Shell principal de la aplicación
│   └── index.css                 # Configuración de Tailwind CSS
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── package.json
```

---

## Arquitectura de privacidad

VeilPaste **no tiene backend**. Todo el procesamiento de expresiones regulares, la validación Luhn, el scoring de entropía y el vault de tokens se ejecutan de forma síncrona en la memoria de tu navegador. Las preferencias (tema, reglas personalizadas, lista blanca) se almacenan exclusivamente en el `localStorage` de tu navegador.

**Ningún dato tuyo sale nunca de tu dispositivo.**

---

## Contribuir

¡Las contribuciones son bienvenidas! Por favor, lee [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir un pull request.

## Licencia

Licencia MIT — Copyright (c) 2026 **Abel Blanco Muñoz**. Ver [LICENSE](LICENSE) para más detalles.
