Copyright (C) Microsoft Corporation. Todos los derechos reservados.

Instale la versión más reciente de PowerShell para obtener nuevas características y mejoras. https://aka.ms/PSWindows

PS C:\Users\bauti\Downloads> node prueba.js

╔═══════════════════════════════════════════════════╗
║     PRUEBA DE APIs - AEROSENSE                    ║
╚═══════════════════════════════════════════════════╝

Coordenadas de prueba: 40.7128, -74.006 (Nueva York)

[1/4] Probando NASA TEMPO API...

✗ NASA TEMPO API
  Error de autenticación (Status: 302)

[2/4] Probando OpenAQ API...

✗ OpenAQ API
  Error en la petición (Status: 410)
  Detalles: {"message": "Gone. Version 1 and Version 2 API endpoints are retired and no longer available. Please migrate to Version 3 endpoints."}

[3/4] Probando OpenWeatherMap API...

✓ OpenWeatherMap API
  API funcionando correctamente
  Detalles: Clima actual en New York: few clouds, 25.17°C

[4/4] Probando Supabase API...

✓ Supabase API
  Conexión exitosa
  Detalles: Base de datos accesible

═══════════════════════════════════════════════════

RESUMEN DE PRUEBAS:

2/4 APIs funcionando correctamente (50%)

⚠ Algunas APIs presentan problemas.
  Revisa las APIs fallidas arriba para más detalles.

PS C:\Users\bauti\Downloads>