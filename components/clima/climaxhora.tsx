// Importar React y hooks necesarios para optimización
import React, { useContext, useMemo, useCallback } from 'react';
// Importar componentes de React Native para la interfaz
import { View, Text, ScrollView, StyleSheet, Image } from 'react-native';
// Importar contexto del clima para acceder a datos meteorológicos
import { WeatherContext } from '../../contexts/WeatherContext';
// Importar utilidades para manejo de tiempo y zonas horarias
import { getCurrentHourInTimezone, formatHourlyTime, isValidTimezone } from '../../utils/timeUtils';

// Componente funcional para mostrar pronóstico por horas
export default function ClimaXHora() {
  // Extraer datos del clima y estado de carga del contexto
  const { weatherData, loading } = useContext(WeatherContext);

  // Verificar si los datos están cargando
  // Mostrar mensaje de carga mientras se obtienen los datos
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Pronóstico por Horas</Text>
        <Text style={[styles.title, { fontSize: 16, opacity: 0.7 }]}>
          Cargando datos del clima...
        </Text>
      </View>
    );
  }

  // Verificar si tenemos datos básicos del clima
  // Si no hay datos disponibles, mostrar mensaje informativo
  if (!weatherData) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Pronóstico por Horas</Text>
        <Text style={[styles.title, { fontSize: 16, opacity: 0.7 }]}>
          No hay datos del clima disponibles
        </Text>
      </View>
    );
  }

  // Memoizar los datos de pronóstico por horas para evitar recálculos innecesarios
  // Se recalcula cuando cambian los datos del pronóstico, zona horaria o hora local
  const hourlyData = useMemo(() => {
    // Definir el tipo de datos para cada hora del pronóstico
    // Incluye toda la información meteorológica disponible por hora
    type HourlyDataType = Array<{
      time_epoch: number;        // Timestamp en formato epoch
      time: string;              // Hora en formato string
      temp_c: number;            // Temperatura en Celsius
      temp_f: number;            // Temperatura en Fahrenheit
      is_day: number;            // Indicador si es de día (1) o noche (0)
      condition: {               // Condiciones meteorológicas
        text: string;            // Descripción textual
        icon: string;            // URL del ícono
        code: number;            // Código de condición
      };
      wind_kph: number;          // Velocidad del viento en km/h
      wind_mph: number;          // Velocidad del viento en mph
      wind_dir: string;          // Dirección del viento
      pressure_mb: number;       // Presión en milibares
      pressure_in: number;       // Presión en pulgadas
      precip_mm: number;         // Precipitación en mm
      precip_in: number;         // Precipitación en pulgadas
      humidity: number;          // Humedad relativa (%)
      cloud: number;             // Cobertura de nubes (%)
      feelslike_c: number;       // Sensación térmica en Celsius
      feelslike_f: number;       // Sensación térmica en Fahrenheit
      windchill_c: number;       // Sensación de frío por viento en Celsius
      windchill_f: number;       // Sensación de frío por viento en Fahrenheit
      heatindex_c: number;       // Índice de calor en Celsius
      heatindex_f: number;       // Índice de calor en Fahrenheit
      dewpoint_c: number;        // Punto de rocío en Celsius
      dewpoint_f: number;        // Punto de rocío en Fahrenheit
      will_it_rain: number;      // Indicador si lloverá (1/0)
      chance_of_rain: number;    // Probabilidad de lluvia (%)
      will_it_snow: number;      // Indicador si nevará (1/0)
      chance_of_snow: number;    // Probabilidad de nieve (%)
      vis_km: number;            // Visibilidad en kilómetros
      vis_miles: number;         // Visibilidad en millas
      gust_kph: number;          // Ráfagas de viento en km/h
      gust_mph: number;          // Ráfagas de viento en mph
      uv: number;                // Índice UV
    }>;

    // Inicializar array vacío para los datos por horas
    let data: HourlyDataType = [];
    
    try {
      // Verificar que tenemos todos los datos necesarios del pronóstico
      // Validar estructura completa de datos antes de procesar
      if (weatherData && 
          weatherData.forecast && 
          weatherData.forecast.forecastday && 
          Array.isArray(weatherData.forecast.forecastday) &&
          weatherData.forecast.forecastday.length > 0 &&
          weatherData.forecast.forecastday[0] &&
          weatherData.forecast.forecastday[0].hour &&
          Array.isArray(weatherData.forecast.forecastday[0].hour)) {
        
        // Obtener la hora actual de la ciudad usando la zona horaria correcta
        const timezone = weatherData.location?.tz_id;
        let currentHour: number;
        
        // Determinar la hora actual basada en la zona horaria
        if (timezone && isValidTimezone(timezone)) {
          // Usar la zona horaria específica de la ubicación para mayor precisión
          currentHour = getCurrentHourInTimezone(timezone);
        } else {
          // Fallback: usar la hora local proporcionada por la API
          const currentLocalTime = weatherData.location?.localtime || new Date().toISOString();
          currentHour = new Date(currentLocalTime).getHours();
        }
        
        // Obtener todas las horas del día actual desde la hora actual
        // Esto excluye las horas pasadas del día
        const todayHours = weatherData.forecast.forecastday[0].hour.slice(currentHour);
        data = [...todayHours];
        
        // Si necesitamos más horas para completar 12, agregar del día siguiente
        // Verificar que existe el pronóstico del día siguiente
        if (data.length < 12 && 
            weatherData.forecast.forecastday.length > 1 &&
            weatherData.forecast.forecastday[1] &&
            weatherData.forecast.forecastday[1].hour &&
            Array.isArray(weatherData.forecast.forecastday[1].hour)) {
          // Calcular cuántas horas necesitamos del día siguiente
          const hoursNeeded = 12 - data.length;
          // Tomar las primeras horas del día siguiente
          const tomorrowHours = weatherData.forecast.forecastday[1].hour.slice(0, hoursNeeded);
          // Combinar horas de hoy y mañana
          data = [...data, ...tomorrowHours];
        }
        
        // Limitar a 12 horas máximo para mantener consistencia en la UI
        data = data.slice(0, 12);
      }
    } catch (error) {
      // Manejo de errores en el procesamiento de datos
      console.log('Error procesando datos por horas:', error);
      data = [];
    }

    // Retornar los datos procesados
    return data;
  }, [
    // Dependencias del useMemo: se recalcula cuando cambian estos valores
    weatherData?.forecast?.forecastday,    // Datos del pronóstico
    weatherData?.location?.tz_id,          // Zona horaria
    weatherData?.location?.localtime       // Hora local
  ]);

  // Memoizar los datos actuales para usar como fallback
  // Se usa cuando no hay datos por horas disponibles
  const currentWeatherData = useMemo(() => {
    // Si no hay datos actuales, retornar null
    if (!weatherData?.current) return null;
    
    // Procesar y formatear los datos actuales del clima
    return {
      // Temperatura actual redondeada o placeholder
      temperature: weatherData.current.temp_c !== undefined 
        ? Math.round(weatherData.current.temp_c) 
        : '--',
      // Descripción de las condiciones actuales
      condition: weatherData.current.condition?.text || 'N/A',
      // Sensación térmica redondeada o placeholder
      feelsLike: weatherData.current.feelslike_c !== undefined 
        ? Math.round(weatherData.current.feelslike_c) 
        : '--',
      // Humedad relativa o placeholder
      humidity: weatherData.current.humidity !== undefined 
        ? weatherData.current.humidity 
        : '--',
      // Velocidad del viento redondeada o placeholder
      windSpeed: weatherData.current.wind_kph !== undefined 
        ? Math.round(weatherData.current.wind_kph) 
        : '--'
    };
  }, [weatherData?.current]); // Dependencia: datos actuales del clima

  // Optimizar la función formatTime con useCallback
  const formatTime = useCallback((timeString: string, isFirst: boolean = false) => {
    try {
      const timezone = weatherData?.location?.tz_id || '';
      return formatHourlyTime(timeString, timezone, isFirst);
    } catch (error) {
      console.log('Error formateando tiempo:', error);
      return 'N/A';
    }
  }, [weatherData?.location?.tz_id]);

  // Si no tenemos datos por horas, mostrar datos actuales
  if (hourlyData.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Pronóstico por Horas</Text>
        <Text style={[styles.title, { fontSize: 16, opacity: 0.7, marginBottom: 20 }]}>
          Mostrando datos actuales
        </Text>
        {currentWeatherData && (
          <View style={styles.currentDataContainer}>
            <Text style={styles.currentTemp}>
              {currentWeatherData.temperature}°C
            </Text>
            <Text style={styles.currentCondition}>
              {currentWeatherData.condition}
            </Text>
            <Text style={styles.currentDetails}>
              Sensación térmica: {currentWeatherData.feelsLike}°C
            </Text>
            <Text style={styles.currentDetails}>
              Humedad: {currentWeatherData.humidity}%
            </Text>
            <Text style={styles.currentDetails}>
              Viento: {currentWeatherData.windSpeed} km/h
            </Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pronóstico por Horas</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        {hourlyData.map((hour, index) => {
          if (!hour || typeof hour !== 'object') return null;
          
          return (
            <View key={`hour-${index}-${hour.time || index}`} style={styles.hourCard}>
              <Text style={styles.time}>
                 {hour.time ? formatTime(hour.time, index === 0) : 'N/A'}
               </Text>
              <Image 
                source={{ uri: `https:${hour.condition?.icon || ''}` }}
                style={styles.weatherIcon}
                resizeMode="contain"
              />
              <Text style={styles.temperature}>
                {hour.temp_c !== undefined ? Math.round(hour.temp_c) : '--'}°
              </Text>
              <Text style={styles.condition}>
                {hour.condition && hour.condition.text ? hour.condition.text : 'N/A'}
              </Text>
              <Text style={styles.detail}>
                {hour.chance_of_rain !== undefined ? hour.chance_of_rain : 0}% lluvia
              </Text>
            </View>
          );
        }).filter(Boolean)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    marginHorizontal: 20,
  },
  scrollView: {
    paddingLeft: 20,
  },
  hourCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
    width: 80,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  time: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
    marginBottom: 6,
    fontWeight: '500',
  },
  weatherIcon: {
    width: 32,
    height: 32,
    marginBottom: 6,
  },
  temperature: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  condition: {
    fontSize: 10,
    color: '#fff',
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 4,
  },
  feelsLike: {
    fontSize: 9,
    color: '#fff',
    opacity: 0.7,
    marginBottom: 4,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 2,
  },
  detail: {
    fontSize: 8,
    color: '#fff',
    opacity: 0.8,
    flex: 1,
    textAlign: 'center',
  },
  currentDataContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 15,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  currentTemp: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  currentCondition: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 15,
    textAlign: 'center',
  },
  currentDetails: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginBottom: 5,
  },
});
