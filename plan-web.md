# Plan · Web de Zaracrackers (estructura, sin código)

## Contexto
El directorio solo tiene `CLAUDE.md` y `brief-zaracrackers.md`. Queremos una web estática (HTML + CSS, sin build) que presente la comunidad a dos públicos: la **comunidad** (tono cercano, tuteo) y las **instituciones** (tono profesional). Nota: el brief define Zaracrackers como comunidad sin servicios comerciales, así que la web debe hablar de "comunidad" y de servicios **gratuitos**, no de "startup" ni de precios.

## Árbol de archivos
```
/
├── index.html              ← página única con 5 secciones (anclas)
├── equipo/
│   ├── alex.html
│   ├── jorge.html
│   └── diego.html
├── css/
│   └── estilos.css         ← hoja única compartida
└── img/                    ← logo (ya existe) y fotos del equipo (pendiente)
```
Las fichas enlazan a `../css/estilos.css` y vuelven a `../index.html#equipo`.

## index.html — secciones
Cabecera común: logo + menú de anclas (Inicio · Servicios · Proyectos · Equipo · Contacto). Pie común: lema, nota ética, © y enlaces a redes/Discord.

1. **Inicio (`#inicio`)** — logo, titular, lema *"Lo importante es aportar para crecer."*, 1–2 frases de qué es Zaracrackers (red team, blue team, pentesting, defensa, auditoría web; ámbito hispanohablante). Dos botones: "Únete al Discord" (comunidad) y "Colabora con nosotros" (instituciones → `#contacto`). Fondo con efectro cmatrix, que bajen numeros algunos rojos, otros azules, y letras en morado
2. **Servicios (`#servicios`)** — aviso destacado "Todo es gratuito". Tres tarjetas:
   - Formación presencial (ponencias, talleres, meetups en universidades, FP y colegios).
   - Práctica (laboratorios, retos CTF, ejercicios red/blue team).
   - Comunidad y contenido (Discord con mentorías y grupos de estudio, blog, vídeos, pódcast).
3. **Proyectos (`#proyectos`)** — dos tarjetas con: qué es, para quién, frecuencia actual y objetivo. Marcar los nombres como provisionales (o usar un nombre neutro) según CLAUDE.md:
   - AuditLab Campus — auditoría web sobre web de prueba con una universidad de Madrid, 1.º de Ingeniería.
   - HackMeet — quedadas de pentesting: hardware hacking presencial + auditoría web en Discord.
   - Bloque de **principio ético**: entornos propios o con autorización expresa.
4. **Equipo (`#equipo`)** — tres tarjetas (foto/avatar, nombre, rol, especialidad) con enlace "Ver ficha" a `equipo/<nombre>.html`.
5. **Contacto (`#contacto`)** — dos vías diferenciadas:
   - Comunidad: enlace al Discord y redes.
   - Instituciones: email de contacto y breve texto sobre colaboraciones (charlas gratuitas, subvenciones, ayuntamientos). Formulario opcional solo como `mailto:` (sin backend).

## equipo/*.html — ficha por persona
Misma cabecera/pie que el index. Contenido:
- Foto, nombre, rol.
- Formación (Alex: DAM · Jorge: Ingeniería Informática · Diego: Ciberseguridad).
- Especialidad (Alex: IA aplicada a ciberseguridad · Jorge: criptografía y pentesting · Diego: pentesting web, blue team, hacking hardware).
- Qué aporta en Zaracrackers (Alex: plataforma e IA · Jorge: talleres técnicos · Diego: comunidad, contenido, redes y universidades).
- Proyectos en los que participa y enlaces personales (pendientes).
- Botón "Volver al equipo".

## css/estilos.css — organización
1. Variables en `:root`: `--morado #6D28D9`, `--rojo #E63946`, `--azul #1D4ED8`, `--fondo #0F0B1E`, texto claro, tipografías, espaciados (hex ajustables al logo en un solo sitio).
2. Reset/base y tipografía.
3. Layout: contenedor, cabecera fija con menú, pie.
4. Componentes: botones, tarjetas (servicio, proyecto, miembro), aviso "gratuito", bloque ético, etiqueta "provisional".
5. Acentos temáticos: rojo para red team, azul para blue team, morado como unión.
6. Página de ficha de equipo.
7. Responsive (menú y rejillas a una columna en móvil) y foco visible para accesibilidad.

## Pendientes de decidir / datos que faltan
- URL del Discord, redes y email de contacto.
- Archivo del logo y fotos del equipo.
- Nombres definitivos de los proyectos.

## Verificación (cuando se implemente)
- Abrir `index.html` en el navegador: las 5 anclas del menú funcionan.
- Desde Equipo, abrir cada ficha y volver; comprobar que el CSS carga con la ruta relativa.
- Revisar a 375 px de ancho (sin scroll horizontal) y contraste del texto sobre `#0F0B1E`.
- Actualizar `CLAUDE.md` con la estructura resultante.
