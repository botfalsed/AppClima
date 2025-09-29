// Importar React y hooks para optimización de rendimiento
import React, { useContext, useMemo, useCallback } from 'react';
// Importar componentes básicos de React Native para la interfaz
import { View, Text, StyleSheet, Image } from 'react-native';
// Importar el contexto del clima para acceder a los datos del pronóstico
import { WeatherContext } from '../../contexts/WeatherContext';

// Componente para mostrar el pronóstico extendido por días
export default function ClimaXDias() {
  // Extraer datos del clima del contexto
  const { weatherData } = useContext(WeatherContext);

  // Memoizar los datos de pronóstico para evitar recálculos innecesarios
  // Se recalcula solo cuando cambian los datos del pronóstico
  const forecastDays = useMemo(() => {
    // Verificar que existen datos de pronóstico
    if (!weatherData?.forecast?.forecastday) {
      return [];
    }
    // Retornar días del pronóstico excluyendo el día actual (slice(1))
    return weatherData.forecast.forecastday.slice(1);
  }, [weatherData?.forecast?.forecastday]);

  // Función optimizada para formatear fecha a día de la semana
  // useCallback evita recrear la función en cada render
  const formatDate = useCallback((dateString: string) => {
    try {
      // Parsear la fecha de manera robusta dividiendo por guiones
      const dateParts = dateString.split('-');
      if (dateParts.length !== 3) {
        return 'N/A';
      }
      
      // Extraer componentes de fecha y convertir a números
      const year = parseInt(dateParts[0], 10);
      const month = parseInt(dateParts[1], 10) - 1; // Los meses en JS van de 0-11
      const day = parseInt(dateParts[2], 10);
      
      // Crear fecha usando constructor específico (más confiable en dispositivos móviles)
      const date = new Date(year, month, day);
      
      // Verificar que la fecha creada es válida
      if (isNaN(date.getTime())) {
        return 'N/A';
      }
      
      // Array de nombres de días abreviados en español
      const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      // Retornar el día de la semana correspondiente
      return days[date.getDay()];
    } catch (error) {
      // Manejo de errores en el formateo
      console.log('Error formateando fecha:', error);
      return 'N/A';
    }
  }, []); // Sin dependencias, la función es estática

  // Función optimizada para formatear fecha para mostrar (día y mes)
  // useCallback evita recrear la función en cada render
  const formatDateDisplay = useCallback((dateString: string) => {
    try {
      // Parsear la fecha de manera robusta dividiendo por guiones
      const dateParts = dateString.split('-');
      if (dateParts.length !== 3) {
        return 'N/A';
      }
      
      // Extraer componentes de fecha y convertir a números
      const year = parseInt(dateParts[0], 10);
      const month = parseInt(dateParts[1], 10) - 1; // Los meses en JS van de 0-11
      const day = parseInt(dateParts[2], 10);
      
      // Crear fecha usando constructor específico
      const date = new Date(year, month, day);
      
      // Verificar que la fecha creada es válida
      if (isNaN(date.getTime())) {
        return 'N/A';
      }
      
      // Array de nombres de meses abreviados en español
      // Formatear manualmente para evitar problemas de localización
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 
                     'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      
      // Retornar formato "día mes" (ej: "15 Mar")
      return `${day} ${months[month]}`;
    } catch (error) {
      // Manejo de errores en el formateo
      console.log('Error formateando fecha para mostrar:', error);
      return 'N/A';
    }
  }, []); // Sin dependencias, la función es estática

  // Memoizar los datos procesados del pronóstico para evitar recálculos
  // Se recalcula cuando cambian los días del pronóstico o las funciones de formateo
  const processedForecastData = useMemo(() => {
    // Mapear cada día del pronóstico a un objeto con datos procesados
    return forecastDays.map((day, index) => ({
      key: `day-${index}-${day.date}`,                                    // Clave única para React
      dayName: index === 0 ? 'Mañana' : formatDate(day.date),            // "Mañana" para el primer día, luego día de semana
      dateDisplay: formatDateDisplay(day.date),                          // Fecha formateada para mostrar
      iconUrl: `https:${day.day.condition.icon}`,                        // URL completa del ícono del clima
      maxTemp: Math.round(day.day.maxtemp_c),                            // Temperatura máxima redondeada
      minTemp: Math.round(day.day.mintemp_c),                            // Temperatura mínima redondeada
      avgTemp: Math.round(day.day.avgtemp_c),                            // Temperatura promedio redondeada
      condition: day.day.condition.text,                                 // Descripción del clima
      rainChance: day.day.daily_chance_of_rain,                          // Probabilidad de lluvia (%)
      maxWind: Math.round(day.day.maxwind_kph),                          // Velocidad máxima del viento redondeada
      avgHumidity: day.day.avghumidity,                                  // Humedad promedio (%)
      uv: day.day.uv,                                                    // Índice UV
      sunrise: day.astro.sunrise,                                        // Hora de amanecer
      sunset: day.astro.sunset,                                          // Hora de atardecer
      moonPhase: day.astro.moon_phase                                    // Fase lunar
    }));
  }, [forecastDays, formatDate, formatDateDisplay]); // Dependencias del useMemo

  // Verificar si hay datos de pronóstico disponibles
  // Si no hay días en el pronóstico, mostrar mensaje informativo
  if (forecastDays.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>No hay datos de pronóstico disponibles</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pronóstico de {processedForecastData.length} Días</Text>
      <View style={styles.forecastContainer}>
        {processedForecastData.map((dayData) => (
          <View key={dayData.key} style={styles.dayCard}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayName}>
                {dayData.dayName}
              </Text>
              <Text style={styles.date}>
                {dayData.dateDisplay}
              </Text>
            </View>
            
            <View style={styles.weatherIconContainer}>
              <Image 
                source={{ uri: dayData.iconUrl }}
                style={styles.weatherIcon}
                resizeMode="contain"
              />
            </View>
            
            <View style={styles.temperatureContainer}>
              <Text style={styles.maxTemp}>
                {dayData.maxTemp}°
              </Text>
              <Text style={styles.minTemp}>
                {dayData.minTemp}°
              </Text>
              <Text style={styles.avgTemp}>
                Promedio: {dayData.avgTemp}°
              </Text>
            </View>
            
            <Text style={styles.condition}>
              {dayData.condition}
            </Text>
            
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Lluvia</Text>
                <Text style={styles.detailValue}>💧 {dayData.rainChance}%</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Viento</Text>
                <Text style={styles.detailValue}>💨 {dayData.maxWind} km/h</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Humedad</Text>
                <Text style={styles.detailValue}>💧 {dayData.avgHumidity}%</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>UV</Text>
                <Text style={styles.detailValue}>☀️ {dayData.uv}</Text>
              </View>
            </View>
            
            {/* Información de astronomía */}
            <View style={styles.astroContainer}>
              <View style={styles.astroItem}>
                <Text style={styles.astroLabel}>🌅 Amanecer</Text>
                <Text style={styles.astroValue}>{dayData.sunrise}</Text>
              </View>
              <View style={styles.astroItem}>
                <Text style={styles.astroLabel}>🌇 Atardecer</Text>
                <Text style={styles.astroValue}>{dayData.sunset}</Text>
              </View>
              <View style={styles.astroItem}>
                <Text style={styles.astroLabel}>🌙 Fase lunar</Text>
                <Text style={styles.astroValue}>{dayData.moonPhase}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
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
  },
  forecastContainer: {
    gap: 15,
  },
  dayCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 15,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dayName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  date: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.7,
  },
  weatherIconContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  weatherIcon: {
    width: 40,
    height: 40,
    marginBottom: 0,
  },
  temperatureContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  maxTemp: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginRight: 10,
  },
  minTemp: {
    fontSize: 18,
    color: '#fff',
    opacity: 0.7,
    marginRight: 10,
  },
  avgTemp: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.6,
  },
  condition: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 10,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  detailItem: {
    width: '48%',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.7,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    fontWeight: '500',
  },
  astroContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  astroItem: {
    flex: 1,
    alignItems: 'center',
  },
  astroLabel: {
    fontSize: 11,
    color: '#fff',
    opacity: 0.7,
    marginBottom: 2,
  },
  astroValue: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
    fontWeight: '500',
  },
});

