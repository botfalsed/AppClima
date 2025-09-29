/**
 * UTILIDAD DE SELECCIÓN DE FONDOS METEOROLÓGICOS
 * 
 * Este archivo contiene funciones para mapear códigos de condiciones climáticas
 * a imágenes de fondo apropiadas, considerando si es día o noche.
 * 
 * Funcionalidades principales:
 * - Mapeo de códigos WeatherAPI a imágenes de fondo
 * - Diferenciación entre fondos de día y noche
 * - Soporte para todas las condiciones meteorológicas principales
 * - Fallback a imagen predeterminada para códigos no reconocidos
 * 
 * Estructura de archivos de imagen:
 * - /assets/images/soleado.jpg - Día despejado
 * - /assets/images/nocheDespejada.jpg - Noche despejada
 * - /assets/images/parcialmenteNublado.jpg - Día parcialmente nublado
 * - /assets/images/nocheParcialDespejada.jpg - Noche parcialmente nublada
 * - Y muchas más variaciones para diferentes condiciones...
 */

/**
 * Selecciona la imagen de fondo apropiada basada en el código de condición climática y período del día
 * 
 * @param conditionCode - Código numérico de condición de WeatherAPI (ej: 1000 = despejado)
 * @param isDay - Indicador de período: 1 = día, 0 = noche (por defecto: 1)
 * @returns Referencia a la imagen de fondo correspondiente usando require()
 * 
 * Mapeo de condiciones principales:
 * - 1000: Despejado/Soleado
 * - 1003: Parcialmente nublado
 * - 1006/1009: Nublado/Cubierto
 * - 1030/1135/1147: Niebla/Bruma
 * - 1150/1153/1168/1171: Llovizna
 * - 1063/1180-1246: Lluvia (ligera a torrencial)
 * - 1069/1204-1264: Aguanieve/Granizo
 * - 1087/1273-1282: Tormentas eléctricas
 * - 1066/1114-1258: Nieve (ligera a intensa)
 */
export const getWeatherBackground = (conditionCode: number, isDay: number = 1) => {
  // Códigos de condición climática de WeatherAPI.com
  // Referencia: https://www.weatherapi.com/docs/weather_conditions.json
  
  // CONDICIONES DESPEJADAS (Código 1000)
  // Cielo completamente despejado, sin nubes
  if ([1000].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/soleado.jpg')           // Día soleado brillante
      : require('@/assets/images/nocheDespejada.jpg');   // Noche estrellada
  }
  
  // CONDICIONES PARCIALMENTE NUBLADAS (Código 1003)
  // Algunas nubes dispersas, mayormente despejado
  if ([1003].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/parcialmenteNublado.jpg')      // Día con nubes dispersas
      : require('@/assets/images/nocheParcialDespejada.jpg');   // Noche con algunas nubes
  }
  
  // CONDICIONES NUBLADAS (Códigos 1006, 1009)
  // Cielo cubierto de nubes, poca o ninguna luz solar directa
  if ([1006, 1009].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/nublado_dia.jpg')       // Día gris y nublado
      : require('@/assets/images/nublado_noche.jpg');    // Noche cubierta
  }
  
  // Niebla / Bruma
  if ([1030, 1135, 1147].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/niebla_dia.jpg') // Niebla de día
      : require('@/assets/images/niebla_noche.jpg'); // Niebla de noche
  }
  
  // Llovizna
  if ([1150, 1153, 1168, 1171].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/llovizna_dia.jpg') // Llovizna de día
      : require('@/assets/images/llovizna_noche.jpg'); // Llovizna de noche
  }

  // Lluvia (ligera a fuerte)
  if ([1063, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/llovizna_dia.jpg') // Lluvia de día
      : require('@/assets/images/llovizna_noche.jpg'); // Lluvia de noche
  }
  
  // Aguanieve / Granizo
  if ([1069, 1204, 1207, 1237, 1249, 1252, 1261, 1264].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/granizo_dia.jpg') // Aguanieve de día
      : require('@/assets/images/granizo_noche.jpg'); // Aguanieve de noche
  }

  // Tormenta
  if ([1087, 1273, 1276, 1279, 1282].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/tormenta_dia.jpg') // Tormenta de día
      : require('@/assets/images/tormenta_noche.jpg'); // Tormenta de noche
  }
  
  // Nieve
  if ([1066, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258].includes(conditionCode)) {
    return isDay 
      ? require('@/assets/images/clima.jpg') // Nieve de día (temporal)
      : require('@/assets/images/nieve_noche.jpg'); // Nieve de noche (temporal)
  }
  
  // FONDO PREDETERMINADO
  // Se usa cuando no se reconoce el código de condición o como fallback
  return require('@/assets/images/clima.jpg');
};

/**
 * Alias para compatibilidad con versiones anteriores
 * Mantiene la misma funcionalidad que getWeatherBackground
 * 
 * @deprecated Usar getWeatherBackground en su lugar
 */
export const getBackgroundImage = getWeatherBackground;