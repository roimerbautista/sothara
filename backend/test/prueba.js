#!/usr/bin/env node

/**
 * Script de Prueba de APIs - AeroSense v3.0
 * Verifica que todas las APIs funcionan correctamente
 * ACTUALIZADO: Incluye múltiples métodos para acceder a datos TEMPO
 * 
 * Uso: node test-apis-fixed.js
 */

const https = require('https');
const http = require('http');

// Colores para la terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

// Configuración
const CONFIG = {
  NASA_EARTHDATA_USERNAME: 'bahuro0208',
  NASA_EARTHDATA_PASSWORD: '02080175481989jrbh$SOTHARA',
  TEMPO_API_KEY: 'eyJ0eXAiOiJKV1QiLCJvcmlnaW4iOiJFYXJ0aGRhdGEgTG9naW4iLCJzaWciOiJlZGxqd3RwdWJrZXlfb3BzIiwiYWxnIjoiUlMyNTYifQ.eyJ0eXBlIjoiVXNlciIsInVpZCI6ImJhaHVybzAyMDgiLCJleHAiOjE3NjQ3ODAxMTMsImlhdCI6MTc1OTU5NjExMywiaXNzIjoiaHR0cHM6Ly91cnMuZWFydGhkYXRhLm5hc2EuZ292IiwiaWRlbnRpdHlfcHJvdmlkZXIiOiJlZGxfb3BzIiwiYWNyIjoiZWRsIiwiYXNzdXJhbmNlX2xldmVsIjozfQ.ZYbFpAWsJz_lDABB4QZSJfek8QGaaeCOaQeARN9P1doldHRy1PnAd-tDxW5ZSXJIj7A13MOPTgenwbUzXSybv0SwrmPpsFcpLZ_LppsXwyrgRA17WIXFV9YxATbp7UbE71U9Msf74V7hvOuKK3LBzv_eXtGZRXL-7qwCI0dEpY4oNQWooFIg9flaQ0ZB2rivMUAUWv0L9arTW2li-L5x5epzVPVWjYCUb8NF3qTAvyu8IvN4guYBqgDRCp9dYPPudQIFxzPie4uNP69N2p3ckZ7KvIgF1JKJGSkX6zfs16EGND73v_fzpKYxPwixsDmRh34hHTJCygJkpt36PxFmlg',
  OPENWEATHER_API_KEY: 'ac473b724d43790b865cc082e48c2704',
  OPENAQ_API_KEY: 'ea86430f4195fecc7a683cf18aa5dbd7266d0b8f22c7db660b22fd27ecd3230a',
  OPENAQ_BASE_URL: 'https://api.openaq.org/v3',
  SUPABASE_URL: 'https://qgljuuiqqawsybsivvjn.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFnbGp1dWlxcWF3c3lic2l2dmpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0NDQyOTgsImV4cCI6MjA3MzAyMDI5OH0.rpXnAP4pznC0W3X0SLfp1LFZgRYF3C2NAU3-1ZLeHZ8'
};

// Coordenadas de prueba (Nueva York)
const TEST_COORDS = {
  lat: 40.7128,
  lon: -74.0060
};

// Función auxiliar para hacer peticiones HTTP/HTTPS
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const protocol = urlObj.protocol === 'https:' ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: 15000
    };

    const req = protocol.request(requestOptions, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (options.body) {
      req.write(options.body);
    }

    req.end();
  });
}

// Función para imprimir resultados
function printResult(apiName, success, message, details = null) {
  const icon = success ? '✓' : '✗';
  const color = success ? colors.green : colors.red;
  
  console.log(`${color}${icon} ${apiName}${colors.reset}`);
  console.log(`  ${message}`);
  
  if (details) {
    console.log(`  ${colors.cyan}Detalles:${colors.reset} ${details}`);
  }
  console.log('');
}

// Test 1: NASA CMR API (Sin autenticación - público)
async function testNASACMR() {
  console.log(`${colors.bright}${colors.blue}[1/5] Probando NASA CMR API (Búsqueda TEMPO)...${colors.reset}\n`);
  
  try {
    // CMR API es público, no requiere autenticación para búsquedas básicas
    const apiUrl = 'https://cmr.earthdata.nasa.gov/search/collections.json?short_name=TEMPO_NO2_L2&page_size=1';
    
    const response = await makeRequest(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Client-Id': 'aerosense-test'
      }
    });

    if (response.statusCode === 200) {
      const data = JSON.parse(response.body);
      const entries = data.feed?.entry || [];
      
      if (entries.length > 0) {
        const collection = entries[0];
        printResult(
          'NASA CMR API',
          true,
          'API funcionando correctamente - Datos TEMPO disponibles',
          `Colección: ${collection.title || 'TEMPO NO2'}`
        );
        return true;
      } else {
        printResult(
          'NASA CMR API',
          true,
          'API funcionando pero colección TEMPO no encontrada',
          'Esto puede ser normal si aún no hay datos publicados'
        );
        return true;
      }
    } else {
      printResult(
        'NASA CMR API',
        false,
        `Error en la petición (Status: ${response.statusCode})`,
        response.body.substring(0, 200)
      );
      return false;
    }
  } catch (error) {
    printResult(
      'NASA CMR API',
      false,
      'Error de conexión',
      error.message
    );
    return false;
  }
}

// Test 2: NASA Earthdata Login (Validar credenciales)
async function testEarthdataAuth() {
  console.log(`${colors.bright}${colors.blue}[2/5] Probando NASA Earthdata Authentication...${colors.reset}\n`);
  
  try {
    // Probar el endpoint de tokens
    const apiUrl = 'https://urs.earthdata.nasa.gov/api/users/tokens';
    
    const response = await makeRequest(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${CONFIG.TEMPO_API_KEY}`,
        'Accept': 'application/json'
      }
    });

    if (response.statusCode === 200) {
      printResult(
        'NASA Earthdata Auth',
        true,
        'Token Bearer válido y funcionando',
        'Autenticación exitosa'
      );
      return true;
    } else if (response.statusCode === 401) {
      printResult(
        'NASA Earthdata Auth',
        false,
        'Token expirado o inválido',
        'Genera un nuevo token en: https://urs.earthdata.nasa.gov/users/bahuro0208/user_tokens'
      );
      return false;
    } else {
      printResult(
        'NASA Earthdata Auth',
        false,
        `Error de autenticación (Status: ${response.statusCode})`,
        'Verifica tu token Bearer'
      );
      return false;
    }
  } catch (error) {
    printResult(
      'NASA Earthdata Auth',
      false,
      'Error de conexión',
      error.message
    );
    return false;
  }
}

// Test 3: OpenAQ (Actualizado a v3)
async function testOpenAQ() {
  console.log(`${colors.bright}${colors.blue}[3/5] Probando OpenAQ API...${colors.reset}\n`);
  
  try {
    const url = `${CONFIG.OPENAQ_BASE_URL}/locations?limit=5&coordinates=${TEST_COORDS.lat},${TEST_COORDS.lon}&radius=25000`;
    
    const response = await makeRequest(url, {
      headers: {
        'Accept': 'application/json',
        'X-API-Key': CONFIG.OPENAQ_API_KEY
      }
    });

    if (response.statusCode === 200) {
      const data = JSON.parse(response.body);
      
      if (data.results && data.results.length > 0) {
        const location = data.results[0];
        printResult(
          'OpenAQ API',
          true,
          'API funcionando correctamente',
          `Encontradas ${data.results.length} estaciones - "${location.name || location.id}"`
        );
        return true;
      } else {
        printResult(
          'OpenAQ API',
          true,
          'API funcionando pero sin datos en esta área',
          'No hay estaciones de monitoreo cercanas'
        );
        return true;
      }
    } else {
      printResult(
        'OpenAQ API',
        false,
        `Error en la petición (Status: ${response.statusCode})`,
        response.body.substring(0, 200)
      );
      return false;
    }
  } catch (error) {
    printResult(
      'OpenAQ API',
      false,
      'Error de conexión',
      error.message
    );
    return false;
  }
}

// Test 4: OpenWeatherMap
async function testOpenWeatherMap() {
  console.log(`${colors.bright}${colors.blue}[4/5] Probando OpenWeatherMap API...${colors.reset}\n`);
  
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${TEST_COORDS.lat}&lon=${TEST_COORDS.lon}&appid=${CONFIG.OPENWEATHER_API_KEY}&units=metric`;
    
    const response = await makeRequest(url);

    if (response.statusCode === 200) {
      const data = JSON.parse(response.body);
      
      printResult(
        'OpenWeatherMap API',
        true,
        'API funcionando correctamente',
        `Clima en ${data.name}: ${data.weather[0].description}, ${data.main.temp}°C`
      );
      return true;
    } else if (response.statusCode === 401) {
      printResult(
        'OpenWeatherMap API',
        false,
        'API Key inválida',
        'Verifica tu OPENWEATHER_API_KEY'
      );
      return false;
    } else {
      printResult(
        'OpenWeatherMap API',
        false,
        `Error en la petición (Status: ${response.statusCode})`,
        response.body.substring(0, 200)
      );
      return false;
    }
  } catch (error) {
    printResult(
      'OpenWeatherMap API',
      false,
      'Error de conexión',
      error.message
    );
    return false;
  }
}

// Test 5: Supabase
async function testSupabase() {
  console.log(`${colors.bright}${colors.blue}[5/5] Probando Supabase API...${colors.reset}\n`);
  
  try {
    const url = `${CONFIG.SUPABASE_URL}/rest/v1/`;
    
    const response = await makeRequest(url, {
      headers: {
        'apikey': CONFIG.SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${CONFIG.SUPABASE_ANON_KEY}`
      }
    });

    if (response.statusCode === 200 || response.statusCode === 404) {
      printResult(
        'Supabase API',
        true,
        'Conexión exitosa',
        'Base de datos accesible'
      );
      return true;
    } else if (response.statusCode === 401) {
      printResult(
        'Supabase API',
        false,
        'Error de autenticación',
        'Verifica tu SUPABASE_ANON_KEY'
      );
      return false;
    } else {
      printResult(
        'Supabase API',
        false,
        `Error en la conexión (Status: ${response.statusCode})`,
        response.body.substring(0, 200)
      );
      return false;
    }
  } catch (error) {
    printResult(
      'Supabase API',
      false,
      'Error de conexión',
      error.message
    );
    return false;
  }
}

// Función principal
async function main() {
  console.log(`\n${colors.bright}${colors.cyan}╔═══════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}║     PRUEBA DE APIs - AEROSENSE v3.0              ║${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}╚═══════════════════════════════════════════════════╝${colors.reset}\n`);
  
  console.log(`${colors.yellow}Coordenadas de prueba: ${TEST_COORDS.lat}, ${TEST_COORDS.lon} (Nueva York)${colors.reset}\n`);
  
  const results = [];
  
  // Ejecutar todas las pruebas
  results.push(await testNASACMR());
  results.push(await testEarthdataAuth());
  results.push(await testOpenAQ());
  results.push(await testOpenWeatherMap());
  results.push(await testSupabase());
  
  // Resumen final
  console.log(`${colors.bright}${colors.cyan}═══════════════════════════════════════════════════${colors.reset}\n`);
  console.log(`${colors.bright}RESUMEN DE PRUEBAS:${colors.reset}\n`);
  
  const successful = results.filter(r => r).length;
  const total = results.length;
  const percentage = Math.round((successful / total) * 100);
  
  const summaryColor = percentage === 100 ? colors.green : percentage >= 75 ? colors.yellow : colors.red;
  
  console.log(`${summaryColor}${successful}/${total} APIs funcionando correctamente (${percentage}%)${colors.reset}\n`);
  
  if (percentage === 100) {
    console.log(`${colors.green}${colors.bright}✓ ¡Todas las APIs están funcionando!${colors.reset}`);
    console.log(`${colors.green}  Tu aplicación AeroSense está lista para usar datos reales.${colors.reset}\n`);
  } else if (percentage >= 60) {
    console.log(`${colors.yellow}⚠ Algunas APIs presentan problemas.${colors.reset}`);
    console.log(`${colors.yellow}  Revisa las APIs fallidas arriba para más detalles.${colors.reset}\n`);
  } else {
    console.log(`${colors.red}✗ Varias APIs no están funcionando.${colors.reset}`);
    console.log(`${colors.red}  Verifica tus credenciales y conexión a internet.${colors.reset}\n`);
  }

  // Información adicional sobre TEMPO
  console.log(`${colors.bright}${colors.magenta}INFORMACIÓN SOBRE DATOS TEMPO:${colors.reset}\n`);
  console.log(`${colors.cyan}Para tu aplicación AeroSense, considera estas alternativas:${colors.reset}\n`);
  console.log(`${colors.yellow}1. NASA Worldview${colors.reset} (Visualización web - NO requiere API)`);
  console.log(`   https://worldview.earthdata.nasa.gov/?l=TEMPO_L2_Nitrogen_Dioxide`);
  console.log(`   • Datos TEMPO en tiempo real`);
  console.log(`   • Mapas interactivos de NO2, O3, aerosoles`);
  console.log(`   • Exportación de imágenes\n`);
  
  console.log(`${colors.yellow}2. NASA CMR API${colors.reset} (Búsqueda de datos - Público)`);
  console.log(`   https://cmr.earthdata.nasa.gov/search/`);
  console.log(`   • Buscar colecciones TEMPO`);
  console.log(`   • Metadatos de productos`);
  console.log(`   • No requiere autenticación para búsquedas\n`);
  
  console.log(`${colors.yellow}3. TEMPO Data Portal${colors.reset} (Acceso científico)`);
  console.log(`   https://tempo.si.edu/data_for_scientists.html`);
  console.log(`   • Datos Level 1, 2 y 3`);
  console.log(`   • Descarga directa (requiere autenticación)`);
  console.log(`   • Formatos: NetCDF, HDF5\n`);

  console.log(`${colors.yellow}4. OpenAQ${colors.reset} (Datos en tiempo real de estaciones terrestres)`);
  console.log(`   https://api.openaq.org/`);
  console.log(`   • Datos horarios de calidad del aire`);
  console.log(`   • Cobertura global`);
  console.log(`   • API gratuita y sin autenticación\n`);

  // Recomendación final
  if (!results[1]) {
    console.log(`${colors.bright}${colors.red}⚠ ACCIÓN REQUERIDA:${colors.reset}`);
    console.log(`Tu token Bearer está expirado. Genera uno nuevo:`);
    console.log(`1. Ve a: ${colors.cyan}https://urs.earthdata.nasa.gov/users/bahuro0208/user_tokens${colors.reset}`);
    console.log(`2. Haz clic en "GENERATE TOKEN"`);
    console.log(`3. Copia el nuevo token`);
    console.log(`4. Actualiza CONFIG.TEMPO_API_KEY en este script\n`);
  }
}

// Ejecutar el script
main().catch(error => {
  console.error(`${colors.red}Error fatal:${colors.reset}`, error);
  process.exit(1);
});