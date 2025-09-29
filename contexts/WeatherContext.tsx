// Importa React y hooks necesarios para crear contexto y gestionar estado
import React, { createContext, useState, ReactNode } from 'react';
// Importa funciones del API del clima y tipos de datos
import { 
  fetchWeatherByCity,      // Función para obtener datos completos del clima por ciudad
  fetchCurrentWeather,     // Función para obtener solo datos actuales del clima
  fetchExtendedForecast,   // Función para obtener pronóstico extendido
  searchCities,            // Función para buscar ciudades
  fetchAstronomy,          // Función para obtener datos astronómicos
  WeatherData,             // Tipo de datos del clima
  CityData                 // Tipo de datos de ciudad
} from '@/services/weatherApi';

// Interface que define el tipo del contexto del clima
interface WeatherContextType {
  weatherData: WeatherData | null;                                    // Datos del clima actual (null si no hay datos)
  loading: boolean;                                                   // Estado de carga para operaciones del clima
  error: string | null;                                               // Mensaje de error (null si no hay error)
  searchResults: CityData[];                                          // Resultados de búsqueda de ciudades
  searchLoading: boolean;                                             // Estado de carga para búsqueda de ciudades
  astronomyData: any;                                                 // Datos astronómicos (amanecer, atardecer, etc.)
  fetchWeatherData: (city: string) => Promise<void>;                 // Función para obtener datos completos del clima
  fetchCurrentWeatherData: (city: string) => Promise<void>;          // Función para obtener solo datos actuales
  fetchExtendedWeatherData: (city: string, days?: number) => Promise<void>; // Función para pronóstico extendido
  searchCitiesData: (query: string) => Promise<void>;                // Función para buscar ciudades
  fetchAstronomyData: (city: string, date?: string) => Promise<void>; // Función para datos astronómicos
  clearError: () => void;                                             // Función para limpiar errores
  clearSearchResults: () => void;                                     // Función para limpiar resultados de búsqueda
}

// Crea el contexto del clima con valores por defecto
export const WeatherContext = createContext<WeatherContextType>({
  weatherData: null,                    // Sin datos del clima inicialmente
  loading: false,                       // Sin carga inicial
  error: null,                          // Sin errores inicialmente
  searchResults: [],                    // Lista vacía de resultados de búsqueda
  searchLoading: false,                 // Sin carga de búsqueda inicial
  astronomyData: null,                  // Sin datos astronómicos inicialmente
  fetchWeatherData: async () => {},     // Función vacía por defecto
  fetchCurrentWeatherData: async () => {}, // Función vacía por defecto
  fetchExtendedWeatherData: async () => {}, // Función vacía por defecto
  searchCitiesData: async () => {},     // Función vacía por defecto
  fetchAstronomyData: async () => {},   // Función vacía por defecto
  clearError: () => {},                 // Función vacía por defecto
  clearSearchResults: () => {},         // Función vacía por defecto
});

// Interface para las props del proveedor del contexto
interface WeatherProviderProps {
  children: ReactNode;                  // Componentes hijos que tendrán acceso al contexto
}

// Componente proveedor que envuelve la aplicación y proporciona el estado del clima
export const WeatherProvider: React.FC<WeatherProviderProps> = ({ children }) => {
  // Estado para almacenar los datos del clima
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  // Estado para controlar la carga de datos del clima
  const [loading, setLoading] = useState(false);
  // Estado para almacenar mensajes de error
  const [error, setError] = useState<string | null>(null);
  // Estado para almacenar resultados de búsqueda de ciudades
  const [searchResults, setSearchResults] = useState<CityData[]>([]);
  // Estado para controlar la carga de búsqueda de ciudades
  const [searchLoading, setSearchLoading] = useState(false);
  // Estado para almacenar datos astronómicos
  const [astronomyData, setAstronomyData] = useState<any>(null);

  // Función utilitaria para limpiar errores
  const clearError = () => setError(null);
  // Función utilitaria para limpiar resultados de búsqueda
  const clearSearchResults = () => setSearchResults([]);

  // Función para obtener datos completos del clima (actual + pronóstico)
  const fetchWeatherData = async (city: string) => {
    // Activar estado de carga
    setLoading(true);
    // Limpiar errores previos
    setError(null);
    
    try {
      // Llamar al API para obtener datos completos del clima
      const data = await fetchWeatherByCity(city);
      // Actualizar el estado con los nuevos datos
      setWeatherData(data);
      // Asegurar que no hay errores
      setError(null);
    } catch (err) {
      // Manejar errores y establecer mensaje apropiado
      setError(err instanceof Error ? err.message : 'Error al obtener datos del clima');
      // Registrar error en consola para debugging
      console.error('Error fetching weather data:', err);
    } finally {
      // Desactivar estado de carga sin importar el resultado
      setLoading(false);
    }
  };

  // Función para obtener solo datos actuales del clima
  const fetchCurrentWeatherData = async (city: string) => {
    // Activar estado de carga
    setLoading(true);
    // Limpiar errores previos
    setError(null);
    
    try {
      // Llamar al API para obtener solo datos actuales
      const data = await fetchCurrentWeather(city);
      // Actualizar el estado con los datos actuales
      setWeatherData(data);
    } catch (err) {
      // Manejar errores específicos para datos actuales
      setError(err instanceof Error ? err.message : 'Error al obtener datos actuales del clima');
      // Registrar error en consola
      console.error('Error fetching current weather data:', err);
    } finally {
      // Desactivar estado de carga
      setLoading(false);
    }
  };

  // Función para obtener pronóstico extendido
  const fetchExtendedWeatherData = async (city: string, days: number = 14) => {
    // Activar estado de carga
    setLoading(true);
    // Limpiar errores previos
    setError(null);
    
    try {
      // Llamar al API para obtener pronóstico extendido (por defecto 14 días)
      const data = await fetchExtendedForecast(city, days);
      // Actualizar el estado con el pronóstico extendido
      setWeatherData(data);
    } catch (err) {
      // Manejar errores específicos para pronóstico extendido
      setError(err instanceof Error ? err.message : 'Error al obtener pronóstico extendido');
      // Registrar error en consola
      console.error('Error fetching extended forecast:', err);
    } finally {
      // Desactivar estado de carga
      setLoading(false);
    }
  };

  // Función para buscar ciudades
  const searchCitiesData = async (query: string) => {
    // Verificar si la consulta está vacía
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    // Activar estado de carga para búsqueda
    setSearchLoading(true);
    // Limpiar errores previos
    setError(null);
    
    try {
      // Llamar al API para buscar ciudades que coincidan con la consulta
      const results = await searchCities(query);
      // Actualizar el estado con los resultados de búsqueda
      setSearchResults(results);
    } catch (err) {
      // Manejar errores específicos para búsqueda de ciudades
      setError(err instanceof Error ? err.message : 'Error al buscar ciudades');
      // Registrar error en consola
      console.error('Error searching cities:', err);
      // Limpiar resultados en caso de error
      setSearchResults([]);
    } finally {
      // Desactivar estado de carga para búsqueda
      setSearchLoading(false);
    }
  };

  // Función para obtener datos astronómicos
  const fetchAstronomyData = async (city: string, date?: string) => {
    try {
      // Llamar al API para obtener datos astronómicos (amanecer, atardecer, fases lunares)
      const data = await fetchAstronomy(city, date);
      // Actualizar el estado con los datos astronómicos
      setAstronomyData(data);
    } catch (err) {
      // Registrar error en consola para datos astronómicos
      console.error('Error fetching astronomy data:', err);
    }
  };

  // Definir el valor del contexto con todos los estados y funciones
  const value: WeatherContextType = {
    // Estados de datos
    weatherData,        // Datos del clima actual y pronóstico
    loading,           // Estado de carga global
    error,             // Mensajes de error
    searchResults,     // Resultados de búsqueda de ciudades
    searchLoading,     // Estado de carga para búsqueda
    astronomyData,     // Datos astronómicos (amanecer, atardecer, etc.)
    
    // Funciones de obtención de datos
    fetchWeatherData,           // Obtener datos completos del clima
    fetchCurrentWeatherData,    // Obtener solo datos actuales
    fetchExtendedWeatherData,   // Obtener pronóstico extendido
    searchCitiesData,          // Buscar ciudades
    fetchAstronomyData,        // Obtener datos astronómicos
    
    // Funciones utilitarias
    clearError,               // Limpiar errores
    clearSearchResults,       // Limpiar resultados de búsqueda
  };

  // Retornar el proveedor del contexto con el valor definido
  return (
    <WeatherContext.Provider value={value}>
      {children}
    </WeatherContext.Provider>
  );
};