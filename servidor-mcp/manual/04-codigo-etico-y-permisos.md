# Código ético y permisos de práctica

## Código ético

Todo miembro acepta el código ético al crear su cuenta. Es la norma más importante de Zaracrackers.

1. **Solo sistemas propios o con autorización expresa.** Se practica en laboratorio, en CTF o sobre sistemas cuyo dueño ha dado permiso por escrito.
2. **Divulgación responsable.** Las vulnerabilidades se reportan a quien puede arreglarlas y nunca se explotan contra terceros.
3. **Documentar para compartir.** Lo que aprendemos lo documentamos para quien viene detrás.
4. **Respeto.** Nada de acoso, discriminación ni humillar a quien pregunta algo básico.
5. **Legalidad.** Cumplimos la ley y los términos de cada plataforma o competición.

Saltarse el código ético supone la expulsión de la comunidad `[POR DEFINIR: procedimiento]`.

## Hacking ético frente a actividad delictiva

El nombre «crackers» es un guiño de marca, no una invitación. En la comunidad distinguimos con claridad:

- **Legítimo:** pentesting autorizado, red team contratado o acordado, CTF, laboratorios propios, investigación con divulgación responsable.
- **Delictivo:** acceder sin permiso a un sistema ajeno, aunque sea «para mirar», robar datos, dejar servicios sin funcionar o publicar exploits contra objetivos reales.

Si dudas de si algo está permitido, no lo hagas y pregunta antes.

## Permisos de práctica

Cada tipo de práctica tiene un código de permiso que indica qué hace falta antes de empezar.

- **PER-01, laboratorio propio:** máquinas virtuales o contenedores en tu propio equipo. No necesita autorización.
- **PER-02, CTF:** retos de una competición. Se respetan las reglas de la organización; nunca se ataca su infraestructura.
- **PER-03, auditoría web autorizada:** sobre una web de un tercero, solo con autorización escrita del dueño, alcance definido y fechas. Es el caso de la web de prueba de AuditLab Campus (provisional).
- **PER-04, hacking hardware:** solo con dispositivos propios o cedidos para la práctica, como en las quedadas HackMeet (provisional).
- **PER-05, OSINT:** solo con fuentes públicas y sin recopilar datos de personas concretas fuera del ejercicio.
- **PER-06, bug hunting:** solo dentro de los programas y entornos autorizados que publica la comunidad.
- **PER-07, demo en charla:** solo contra entornos montados para la demo.
- **PER-08, material formativo:** se describe la vulnerabilidad, el impacto, la detección y la mitigación, sin cadenas de ataque listas para usar contra sistemas reales.

## Divulgación responsable

Si encuentras una vulnerabilidad en un sistema real, aunque sea por casualidad:

1. No sigas explorando ni descargues datos.
2. Avisa al equipo por mensaje privado en Discord.
3. Se contacta con el responsable del sistema y se le da un plazo razonable para corregirla.
4. Solo cuando esté corregida, y con su permiso, se puede contar en una charla o un writeup.

## Writeups

Cada reto resuelto se documenta en un writeup para la biblioteca de la comunidad. Un buen writeup incluye:

1. El enunciado del reto y su categoría.
2. Los pasos seguidos, incluidos los callejones sin salida.
3. La solución y por qué funciona.
4. Cómo se mitigaría en un sistema real.

No se publican flags ni soluciones de un CTF en curso.
