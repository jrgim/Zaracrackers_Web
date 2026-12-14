# Seguridad y protección de datos

## Datos de los miembros

Guardamos pocos datos de cada miembro: alias, nodo, nivel, correo y puntuación. Son datos personales, y el RGPD (el reglamento europeo de protección de datos) nos obliga a tratarlos con cuidado.

1. **Solo lo necesario.** No pedimos nombre real, teléfono ni dirección si no hace falta.
2. **Alias por defecto.** En el ranking, los writeups y Discord aparece el alias, no el nombre real.
3. **Nada de datos reales en pruebas.** Para probar la web o el chatbot se usan datos inventados, con correos acabados en example.com.
4. **Nada en canales abiertos.** No se comparten correos ni datos de otros miembros en Discord.
5. **Derecho a borrar.** Si alguien pide ver, corregir o borrar sus datos, se pasa al equipo ese mismo día `[POR DEFINIR: responsable de privacidad]`.

## Datos de instituciones y asistentes

Cuando colaboramos con una universidad o un ayuntamiento, las listas de asistentes son suyas. Se usan solo para ese evento y se borran después `[POR DEFINIR: plazo]`.

En los talleres de auditoría web, la web de prueba no contiene datos reales de nadie.

## Qué no se sube nunca a un repositorio

Un repositorio guarda todo su historial: aunque borres un archivo, sigue en los commits antiguos.

- El archivo `.env` y cualquier archivo con claves, tokens o contraseñas.
- Claves privadas SSH y certificados `.pem` o `.key`.
- Listas de miembros o de asistentes.
- Flags y soluciones de un CTF en curso.
- Datos obtenidos en una auditoría autorizada (PER-03): se entregan solo al dueño del sistema.

Antes de cada commit revisa con `git status` qué vas a subir. Si subes algo así por error, avisa al equipo y cambia las claves expuestas: borrar el archivo no basta.

## Si pierdes un dispositivo

Si pierdes el portátil o el móvil con acceso a las cuentas de la comunidad:

1. Avisa al equipo cuanto antes, con el código INC-03 si era el móvil del doble factor.
2. Desde otro dispositivo, cambia las contraseñas de la web, Discord y GitHub.
3. Cierra las sesiones abiertas en esos servicios.
4. Cuenta qué había dentro: repositorios, retos o datos de otros miembros.

Perder un dispositivo no tiene sanción si avisas a tiempo. Lo grave es tardar en decirlo.
