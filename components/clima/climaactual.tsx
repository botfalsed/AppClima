// Importar React y hooks necesarios para optimización de rendimiento
import React, { useContext, useMemo, useCallback } from 'react';
// Importar componentes básicos de React Native para la interfaz
import { View, Text, StyleSheet, Image } from 'react-native';
// Importar el contexto del clima para acceder a los datos globales
import { WeatherContext } from '../../contexts/WeatherContext';
// Importar utilidades para manejo de tiempo y zonas horarias
import { getCurrentTime12HourInTimezone, isValidTimezone } from '../../utils/timeUtils';

// Componente principal para mostrar el clima actual
export default function ClimaActual() {
  // Extraer datos del contexto del clima (datos, estado de carga, errores)
  const { weatherData, loading, error } = useContext(WeatherContext);

  // Extraer datos de manera segura para los Hooks (evita errores si weatherData es null)
  const current = weatherData?.current;
  const location = weatherData?.location;

  // Memoizar la información de fecha y día para evitar recálculos innecesarios
  // Se recalcula solo cuando cambian los datos de ubicación
  const dateInfo = useMemo(() => {
    try {
      // Validar que location existe y tiene las propiedades necesarias
      if (!location) {
        console.log('Location no está disponible');
        throw new Error('Location no disponible');
      }

      // Registrar datos de ubicación para debugging
      console.log('Location data:', {
        tz_id: location.tz_id,
        localtime: location.localtime,
        name: location.name
      });

      // Obtener la zona horaria de la ubicación
      const timezone = location.tz_id;
      let currentDate: Date;
      
      // Prioridad 1: Usar zona horaria específica si está disponible y es válida
      if (timezone && typeof timezone === 'string' && isValidTimezone(timezone)) {
        // Crear fecha usando la zona horaria específica de la ubicación
        currentDate = new Date(new Date().toLocaleString("en-US", { timeZone: timezone }));
        console.log('Usando timezone:', timezone, 'Fecha:', currentDate);
      } else if (location.localtime && typeof location.localtime === 'string') {
        // Prioridad 2: Usar la fecha local proporcionada por la API
        currentDate = new Date(location.localtime);
        console.log('Usando localtime:', location.localtime, 'Fecha:', currentDate);
      } else {
        // Prioridad 3: Usar fecha actual del sistema como último recurso
        currentDate = new Date();
        console.log('Usando fecha actual como fallback:', currentDate);
      }
      
      // Validar que la fecha obtenida es válida
      if (isNaN(currentDate.getTime())) {
        console.log('Fecha inválida, usando fecha actual');
        currentDate = new Date();
      }
      
      // Arrays para nombres de días y meses en español
      const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                         'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      
      // Extraer componentes de la fecha
      const dayIndex = currentDate.getDay();    // Índice del día de la semana (0-6)
      const monthIndex = currentDate.getMonth(); // Índice del mes (0-11)
      const day = currentDate.getDate();        // Día del mes (1-31)
      const year = currentDate.getFullYear();   // Año completo
      
      // Validar que los índices están en rangos válidos
      if (dayIndex < 0 || dayIndex >= dayNames.length) {
        throw new Error(`Índice de día inválido: ${dayIndex}`);
      }
      if (monthIndex < 0 || monthIndex >= monthNames.length) {
        throw new Error(`Índice de mes inválido: ${monthIndex}`);
      }
      if (isNaN(day) || isNaN(year)) {
        throw new Error(`Día o año inválido: día=${day}, año=${year}`);
      }
      
      // Obtener nombres formateados
      const dayName = dayNames[dayIndex];
      const month = monthNames[monthIndex];
      
      // Registrar fecha formateada para debugging
      console.log('Fecha formateada:', { dayName, day, month, year });
      
      // Retornar objeto con información de fecha formateada
      return {
        dayName: dayName || 'Día',                    // Nombre del día con fallback
        fullDate: `${day} de ${month}, ${year}`       // Fecha completa formateada
      };
    } catch (error) {
      // Manejo de errores: usar fecha actual como fallback
      console.log('Error formateando fecha:', error);
      const now = new Date();
      const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                         'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      
      // Retornar fecha actual formateada como fallback seguro
      return {
        dayName: dayNames[now.getDay()] || 'Día',
        fullDate: `${now.getDate()} de ${monthNames[now.getMonth()]}, ${now.getFullYear()}`
      };
    }
  }, [location?.tz_id, location?.localtime, location?.name]); // Dependencias del useMemo

  // Memoizar los datos del clima actual para evitar recálculos innecesarios
  // Se recalcula solo cuando cambian los datos actuales del clima
  const weatherInfo = useMemo(() => {
    // Verificar que existen datos actuales del clima
    if (!current) return null;
    
    // Retornar objeto con datos del clima procesados y formateados
    return {
      temperature: Math.round(current.temp_c),                                    // Temperatura redondeada en Celsius
      feelsLike: Math.round(current.feelslike_c),                                // Sensación térmica redondeada
      condition: current.condition?.text || 'N/A',                               // Descripción del clima
      icon: current.condition?.icon ? `https:${current.condition.icon}` : null,  // URL completa del ícono del clima
      humidity: current.humidity,                                                 // Humedad relativa (%)
      windSpeed: current.wind_kph,                                               // Velocidad del viento (km/h)
      windDirection: current.wind_dir,                                           // Dirección del viento
      pressure: current.pressure_mb,                                             // Presión atmosférica (mb)
      visibility: current.vis_km,                                                // Visibilidad (km)
      uvIndex: current.uv,                                                       // Índice UV
      precipitation: current.precip_mm,                                          // Precipitación (mm)
      gustSpeed: current.gust_kph                                                // Velocidad de ráfagas (km/h)
    };
  }, [current]); // Dependencia: datos actuales del clima

  // Memoizar la hora local para evitar recálculos constantes
  // Se recalcula cuando cambian los datos de zona horaria o hora local
  const localTime = useMemo(() => {
    try {
      // Obtener la zona horaria de la ubicación
      const timezone = location?.tz_id;
      
      // Prioridad 1: Usar zona horaria específica si está disponible y es válida
      if (timezone && isValidTimezone(timezone)) {
        return getCurrentTime12HourInTimezone(timezone);
      } else {
        // Prioridad 2: Usar la hora local proporcionada por la API
        return new Date(location?.localtime || new Date()).toLocaleTimeString('es-ES', { 
          hour: '2-digit',    // Formato de hora de 2 dígitos
          minute: '2-digit'   // Formato de minutos de 2 dígitos
        });
      }
    } catch (error) {
      // Manejo de errores en el formateo de hora
      console.log('Error mostrando hora local:', error);
      // Prioridad 3: Usar hora del sistema como fallback final
      return new Date().toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
  }, [location?.tz_id, location?.localtime]); // Dependencias: zona horaria y hora local

  // Condiciones de retorno temprano después de todos los Hooks
  // IMPORTANTE: Todos los hooks deben ejecutarse antes de cualquier return
  
  // Estado de carga: mostrar indicador mientras se obtienen datos
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  // Estado de error: mostrar mensaje de error si algo falló
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  // Verificar que existen datos del clima
  if (!weatherData) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No hay datos disponibles</Text>
      </View>
    );
  }

  // Verificar que los datos memoizados del clima son válidos
  if (!weatherInfo) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No hay datos del clima disponibles</Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.locationContainer}>
        <Text style={styles.locationText}>{location?.name || 'Ubicación desconocida'}</Text>
        <Text style={styles.countryText}>{location?.country || ''}</Text>
      </View>
      
      <View style={styles.dateContainer}>
        <Text style={styles.dayText}>{dateInfo.dayName}</Text>
        <Text style={styles.dateText}>{dateInfo.fullDate}</Text>
      </View>
      
      <View style={styles.temperatureContainer}>
        <View style={styles.tempAndIcon}>
          <Text style={styles.temperature}>{weatherInfo.temperature}°</Text>
          {weatherInfo.icon && (
            <Image 
              source={{ uri: weatherInfo.icon }}
              style={styles.weatherIcon}
              resizeMode="contain"
            />
          )}
        </View>
        <Text style={styles.condition}>{weatherInfo.condition}</Text>
      </View>
      
      <View style={styles.detailsContainer}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Sensación térmica</Text>
          <Text style={styles.detailValue}>{weatherInfo.feelsLike}°</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Humedad</Text>
          <Text style={styles.detailValue}>{weatherInfo.humidity}%</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Viento</Text>
          <Text style={styles.detailValue}>{weatherInfo.windSpeed} km/h {weatherInfo.windDirection}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Presión</Text>
          <Text style={styles.detailValue}>{weatherInfo.pressure} mb</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Visibilidad</Text>
          <Text style={styles.detailValue}>{weatherInfo.visibility} km</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Índice UV</Text>
          <Text style={styles.detailValue}>{weatherInfo.uvIndex}</Text>
        </View>
        
        {weatherInfo.precipitation > 0 && (
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Precipitación</Text>
            <Text style={styles.detailValue}>{weatherInfo.precipitation} mm</Text>
          </View>
        )}
        
        {weatherInfo.gustSpeed > 0 && (
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Ráfagas</Text>
            <Text style={styles.detailValue}>{weatherInfo.gustSpeed} km/h</Text>
          </View>
        )}
      </View>
      
      {/* Información adicional de ubicación */}
      <View style={styles.locationDetails}>
        <Text style={styles.locationDetailText}>
          {location?.region && `${location.region}, `}{location?.country || ''}
        </Text>
        <Text style={styles.locationDetailText}>
          Hora local: {localTime}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  
  },
  card: {
    backgroundColor: 'rgba(0, 0, 0, 0.512)',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  locationContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  locationText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  countryText: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.8,
    textAlign: 'center',
  },
  dateContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  dayText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  dateText: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    textAlign: 'center',
  },
  temperatureContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  tempAndIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  temperature: {
    fontSize: 72,
    fontWeight: '200',
    color: '#fff',
    textAlign: 'center',
  },
  weatherIcon: {
    width: 80,
    height: 80,
    marginLeft: 15,
  },
  condition: {
    fontSize: 18,
    color: '#fff',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 5,
  },
  detailsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailItem: {
    width: '48%',
    marginBottom: 15,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#ff6b6b',
    textAlign: 'center',
  },
  locationDetails: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  locationDetailText: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    textAlign: 'center',
    marginBottom: 5,
  },
});