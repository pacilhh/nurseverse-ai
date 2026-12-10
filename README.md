# NurseVerse AI

**Inteligencia artificial aplicada a la Enfermería: segura, práctica y basada en evidencia.**

NurseVerse AI es un proyecto de productos digitales para profesionales y estudiantes de Enfermería de Chile y Latinoamérica. Enseña a usar herramientas de IA (ChatGPT, Claude, Gemini) para ahorrar tiempo en registros, planes de cuidado, educación al paciente y trabajo académico, sin poner en riesgo la seguridad del paciente.

Fundadora y autora: **Loreto Paz Huerta H., RN** (Enfermería, Pontificia Universidad Católica de Chile).

---

## Contenido del repositorio

| Carpeta / archivo | Qué es |
|---|---|
| `EBOOKS/ChatGPT-para-Enfermeria-NurseVerse-AI_1.pdf` | Ebook principal, *ChatGPT para Enfermería* (78 páginas) |
| `EBOOKS/Seis-horas-NurseVerse-AI.pdf` | Guía introductoria *Seis horas* (19 páginas) |
| `EBOOKS/EBOOK1/recursos descargables/` | 7 recursos complementarios del ebook principal |
| `sitio-web/` | App web (PWA) publicada en https://nurseverseai.netlify.app |
| `app-android/` | La misma app empaquetada para Google Play (APK y AAB) |

---

## 1. Presentación del proyecto

### El problema
Un profesional de Enfermería dedica entre 5 y 8 horas semanales a tareas que no son el cuidado: redactar educación al paciente, estructurar planes de cuidado, preparar clases, resumir literatura, escribir informes. La IA puede acortar ese trabajo, pero se usa mal: se le piden diagnósticos y dosis, se confía en referencias inventadas y se ingresan datos de pacientes en herramientas públicas.

### La propuesta
NurseVerse AI enseña a usar la IA **donde sirve** (dar forma, explicar y producir borradores) y a frenarla **donde es peligrosa** (diagnosticar, decidir tratamientos o servir de fuente de verdad). Su promesa central es *"Ahorra 6 horas semanales usando IA, sin arriesgar la seguridad del paciente"*.

### Productos

**Ebook *ChatGPT para Enfermería***: guía completa en 6 capítulos.
- **Contenido:** primeros pasos, diseño de prompts profesionales con la fórmula R-C-T-F-E, una biblioteca de **114 prompts**, aplicaciones profesionales con **13 casos reales**, ética, privacidad y seguridad, y el futuro de la profesión.
- **Anexos:** glosario, checklist práctico y bibliografía.
- **Prompts con código único:** modelo (M-01 a M-14), estudiantes (E-01 a E-50) y profesionales (P-01 a P-50).

**Guía *Seis horas***: puerta de entrada de 40 minutos de lectura.
- **Contenido:** qué es y qué no es un modelo de lenguaje, la regla de seguridad que no se rompe, la fórmula de 5 componentes, 7 prompts (uno por día), cómo verificar una respuesta en 90 segundos y un plan de 7 días.

**Recursos descargables**, a los que se accede desde el código QR del ebook:
- guía de recursos
- regalo de 20 prompts
- banco de 114 prompts (Excel)
- tarjetas R-C-T-F-E y de seguridad de datos
- plan de 30 días con checklist
- plantillas editables
- glosario de bolsillo

**App NurseVerse AI**: *kit clínico de turno* para Enfermería, bilingüe (español e inglés).
- **Escalas clínicas:** Glasgow, Braden, Downton, NEWS2, qSOFA, RASS, Barthel, EVA, Apgar y DIVA pediátrica.
- **Triage ESI:** asistente de categorización.
- **Calculadoras:** goteo de mcg/kg/min a ml/h, reposición de Parkland, Holliday-Segar y balance hídrico.
- **Guías de procedimientos y referencias rápidas:** los 10 correctos de la administración de medicamentos, dispositivos de oxígeno y signos vitales pediátricos.
- **Constructor de diagnósticos de enfermería.**
- **Asistente conversacional.**
- **Cuentas de usuario:** registro con correo o Google mediante Firebase Authentication, historial guardado en Firestore y un plan pago gestionado con una función de Netlify.
- **Instalable en el teléfono:** funciona como app (PWA) y está empaquetada para Android con PWABuilder (paquete `nurseverseai.myapp`).
- **Páginas legales que exige Google Play:** privacidad, términos y eliminación de cuenta.

### Modelo de negocio (resumen del plan de agosto de 2026)
La estrategia es una escalera de precios, en lugar de un solo producto:

| Nivel | Producto | Precio |
|---|---|---|
| Gratis | 20 prompts | USD 0 |
| Producto de entrada | 100 prompts clínicos | USD 9 |
| Producto central | Libro completo | USD 29 |
| Mejora de compra | Pack Pro | USD 47 |
| Alto valor | Taller en vivo con certificado | USD 97 |

- **Canales de venta:** Hotmart (Latinoamérica y afiliados), Flow y Mercado Pago (Chile).
- **Lista propia:** captación por correo y WhatsApp.
- **Metas:** USD 200 diarios al día 30 y USD 400 diarios al día 90.

---

## 2. Qué se logró

**Contenido**
- **Ebook principal:** se consolidó a partir de 20 documentos sueltos. Se corrigió el índice, se eliminaron capítulos duplicados, se reconstruyó la jerarquía de títulos y se unificó la numeración de los prompts. El resultado es un PDF maquetado, con índice navegable.
- **Segundo producto terminado:** la guía *Seis horas*, con un enfoque honesto y diferenciador. No promete entusiasmo; dice dónde sirve la IA, dónde falla y dónde es peligrosa.
- **Paquete de recursos descargables:** listo y conectado al ebook mediante un código QR.
- **Línea editorial coherente:** la seguridad del paciente es el eje, con dos reglas innegociables. No se ingresan datos identificables de pacientes y no se inventan referencias.

**Producto digital**
- **App en producción:** está publicada en Netlify, con escalas, calculadoras, triage y asistente, en dos idiomas.
- **Cuentas, historial y cobro:** autenticación real con Firebase, historial por usuario y un flujo de pago ya implementado.
- **Lista para Google Play:** paquetes AAB y APK generados y un `assetlinks.json` publicado.
- **Cumplimiento para la tienda:** las páginas de privacidad, términos y eliminación de cuenta están listas.

**Negocio y marca**
- **Plan de negocio:** escalera de precios, KPI con umbrales de alarma, presupuesto, carta Gantt a 90 días, FODA y Canvas.
- **Identidad visual:** logotipo, portadas y material para Instagram (carrusel de 9 láminas y banner).

---

## 3. Qué mejorar

### Prioridad alta (antes de vender o publicar)
1. **Verificar todas las referencias del ebook.** El manuscrito cita a la OMS, OPS, ICN, ANA, NINR y AHRQ. Cada afirmación debe tener una fuente real y localizable, porque en un libro de salud es el punto donde se pierde la credibilidad.
2. **Revisión clínica de la app.** Las escalas, las calculadoras de dosis y goteo y el triage ESI deben validarse caso por caso contra las fuentes oficiales. También conviene mostrar en cada pantalla la fuente y el aviso de que la app es apoyo y no reemplaza el juicio clínico. Un error en un cálculo de goteo tiene consecuencias reales.
3. **Unificar la llave de firma de Android.** Existen dos paquetes de Google Play con llaves distintas, y el `assetlinks.json` del sitio publica otras huellas.
   - Hay que definir una sola llave, respaldarla fuera del computador y actualizar `assetlinks.json` con la huella de firma de la app que entrega Google Play Console.
   - Si no coinciden, la app se abre mostrando la barra del navegador.
4. **Guardar el código del servidor.** La función de pago (`/.netlify/functions/crear-pago`), las reglas de Firestore y la configuración de Netlify no están en este repositorio, porque no se pueden descargar desde el sitio publicado. Hay que agregarlas sin claves secretas, que se manejan como variables de entorno en Netlify.
5. **Completar los datos editoriales:** ISBN (obligatorio para Amazon KDP) y bibliografía en formato APA 7.

### Prioridad media (crecimiento)
6. **Formatos para tiendas:** generar EPUB y KPF para Amazon KDP y lectores electrónicos. Hoy solo existe el PDF.
7. **Extensión del ebook:** tiene 78 páginas, frente a la meta original de 120 a 180. Se puede ampliar el capítulo 1 (fundamentos de IA) o sumar como anexos los bonus previstos: 50 prompts para clínicas, 50 para docentes y 50 para investigación. La otra opción es ajustar la descripción comercial para no prometer más páginas de las que tiene.
8. **Prueba social:** reunir testimonios y reseñas verificadas, y mostrar ejemplos de antes y después de un plan de cuidados hecho con IA.
9. **Medición:** conectar la app y la página de ventas a los KPI del plan (visitas, conversión, ticket promedio y lista propia) para tomar decisiones con datos.
10. **Formalización:** iniciar actividades ante el SII para emitir boletas o facturas por las ventas.

### Prioridad baja (orden del proyecto)
11. **Separar el código fuente del sitio publicado.** Usar un repositorio propio para la app con despliegue automático a Netlify desde GitHub, para que cada cambio quede versionado.
12. **Ordenar las carpetas de trabajo.** Mantener los borradores, las imágenes y los documentos internos fuera del repositorio, como se hizo en esta limpieza.

---

## Seguridad del repositorio
Este repositorio es **privado** y no contiene:
- llaves de firma de Android
- credenciales de servicio de Firebase
- claves de recuperación
- fotos ni capturas personales

La configuración web de Firebase que aparece en `sitio-web/firebase-config.js` es pública por diseño. La seguridad de los datos la dan las reglas de Firestore y los dominios autorizados en Firebase Authentication.

---

© NurseVerse AI. Todos los derechos reservados. El contenido de los ebooks y recursos es material comercial protegido por derechos de autor.
