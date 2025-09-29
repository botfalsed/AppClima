/**
 * @fileoverview Componente de configuración de notificaciones para la aplicación del clima.
 * 
 * Este componente proporciona una interfaz completa para gestionar todas las configuraciones
 * relacionadas con las notificaciones meteorológicas, incluyendo:
 * - Configuración de ubicación (actual vs. ciudad específica)
 * - Activación/desactivación de notificaciones y sus características (sonido, vibración)
 * - Configuración de frecuencia de verificación del clima
 * - Gestión de horas silenciosas para evitar notificaciones nocturnas
 * - Selección de categorías específicas de alertas meteorológicas
 * - Visualización de estadísticas de notificaciones
 * - Historial completo de notificaciones enviadas
 * - Funciones de prueba y limpieza
 * 
 * @author DSI
 * @version 1.0.0
 * @since 2024
 */

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import NotificationService, { NotificationSettings, PushNotification } from '@/services/notificationService';
import { getCurrentLocation } from '@/services/weatherApi';

/**
 * Componente principal para la configuración de notificaciones meteorológicas.
 * 
 * Proporciona una interfaz completa para que los usuarios gestionen todas las
 * configuraciones relacionadas con las notificaciones del clima, incluyendo
 * ubicación, frecuencia, categorías de alertas, y preferencias de presentación.
 * 
 * @component
 * @returns {JSX.Element} Interfaz de configuración de notificaciones
 * 
 * @example
 * ```tsx
 * import ConfiguracionNotificaciones from '@/components/clima/configuracionNotificaciones';
 * 
 * function App() {
 *   return <ConfiguracionNotificaciones />;
 * }
 * ```
 */
export default function ConfiguracionNotificaciones() {
  // ==================== ESTADO DE CONFIGURACIONES ====================
  
  /** Configuraciones principales de notificaciones con valores por defecto */
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: true,              // Notificaciones habilitadas por defecto
    sound: true,               // Sonido activado
    vibration: true,           // Vibración activada
    checkInterval: 30,         // Verificar cada 30 minutos
    quietHours: {
      enabled: false,          // Horas silenciosas desactivadas inicialmente
      start: '22:00',         // Inicio de horas silenciosas (10 PM)
      end: '07:00',           // Fin de horas silenciosas (7 AM)
    },
    categories: {
      weather: true,          // Alertas meteorológicas generales
      temperature: true,      // Alertas de temperatura
      rain: true,            // Alertas de lluvia
      wind: true,            // Alertas de viento
      uv: true,              // Alertas de índice UV
      airQuality: true,      // Alertas de calidad del aire
    },
  });

  // ==================== ESTADO DE LA INTERFAZ ====================
  
  /** Estado de carga inicial de configuraciones */
  const [loading, setLoading] = useState(true);
  
  /** Control de visibilidad del modal de horas silenciosas */
  const [showQuietHours, setShowQuietHours] = useState(false);
  
  /** Control de visibilidad del modal de historial */
  const [showHistory, setShowHistory] = useState(false);
  
  /** Historial de notificaciones enviadas */
  const [notificationHistory, setNotificationHistory] = useState<PushNotification[]>([]);

  // ==================== CONFIGURACIÓN DE UBICACIÓN ====================
  
  /** Determina si usar ubicación actual o ciudad específica */
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  
  /** Ciudad por defecto cuando no se usa ubicación actual */
  const [defaultCity, setDefaultCity] = useState('Madrid');
  
  /** Nombre de la ubicación actual detectada */
  const [currentLocationName, setCurrentLocationName] = useState('');

  // ==================== ESTADÍSTICAS ====================
  
  /** Estadísticas de notificaciones para mostrar al usuario */
  const [stats, setStats] = useState<{
    totalSent: number;        // Total de notificaciones enviadas
    todaySent: number;        // Notificaciones enviadas hoy
    categoriesEnabled: number; // Número de categorías activas
    lastSent?: number;        // Timestamp de la última notificación
  }>({
    totalSent: 0,
    todaySent: 0,
    categoriesEnabled: 0,
    lastSent: undefined,
  });

  /** Instancia singleton del servicio de notificaciones */
  const notificationService = NotificationService.getInstance();

  // ==================== EFECTOS Y INICIALIZACIÓN ====================

  /**
   * Efecto de inicialización del componente.
   * Carga todas las configuraciones, estadísticas y ubicación actual al montar el componente.
   */
  useEffect(() => {
    loadSettings();    // Cargar configuraciones guardadas
    loadStats();       // Cargar estadísticas de notificaciones
    loadCurrentLocation(); // Obtener ubicación actual
  }, []);

  // ==================== FUNCIONES DE CARGA DE DATOS ====================

  /**
   * Obtiene y establece la ubicación actual del usuario.
   * 
   * Utiliza el servicio de geolocalización para obtener la ubicación actual
   * y actualiza el nombre de la ubicación mostrado en la interfaz.
   * 
   * @async
   * @function
   */
  const loadCurrentLocation = async () => {
    try {
      const location = await getCurrentLocation();
      if (location) {
        setCurrentLocationName(location.city || 'Ubicación actual');
      }
    } catch (error) {
      console.error('Error loading current location:', error);
    }
  };

  /**
   * Carga las configuraciones de notificaciones desde el servicio.
   * 
   * Inicializa el servicio de notificaciones y obtiene las configuraciones
   * actuales guardadas, actualizando el estado del componente.
   * 
   * @async
   * @function
   */
  const loadSettings = async () => {
    try {
      setLoading(true);
      await notificationService.initialize();
      const currentSettings = notificationService.getSettings();
      setSettings(currentSettings);
    } catch (error) {
      console.error('Error loading notification settings:', error);
      Alert.alert('Error', 'No se pudieron cargar las configuraciones');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Carga las estadísticas de notificaciones desde el servicio.
   * 
   * Obtiene información sobre el número total de notificaciones enviadas,
   * las enviadas hoy, categorías activas y la última notificación.
   * 
   * @async
   * @function
   */
  const loadStats = async () => {
    try {
      const notificationStats = await notificationService.getNotificationStats();
      setStats(notificationStats);
    } catch (error) {
      console.error('Error loading notification stats:', error);
    }
  };

  /**
   * Carga el historial completo de notificaciones enviadas.
   * 
   * Obtiene todas las notificaciones enviadas previamente para mostrar
   * en el modal de historial.
   * 
   * @async
   * @function
   */
  const loadHistory = async () => {
    try {
      const history = await notificationService.getNotificationHistory();
      setNotificationHistory(history);
    } catch (error) {
      console.error('Error loading notification history:', error);
    }
  };

  // ==================== FUNCIONES DE ACTUALIZACIÓN ====================

  /**
   * Actualiza las configuraciones de notificaciones.
   * 
   * Combina las configuraciones actuales con las nuevas, actualiza el estado
   * local y persiste los cambios a través del servicio de notificaciones.
   * 
   * @async
   * @function
   * @param {Partial<NotificationSettings>} newSettings - Configuraciones parciales a actualizar
   */
  const updateSettings = async (newSettings: Partial<NotificationSettings>) => {
    try {
      const updatedSettings = { ...settings, ...newSettings };
      setSettings(updatedSettings);
      await notificationService.updateSettings(newSettings);
      await loadStats(); // Actualizar estadísticas después del cambio
    } catch (error) {
      console.error('Error updating settings:', error);
      Alert.alert('Error', 'No se pudieron guardar las configuraciones');
    }
  };

  // ==================== ACCIONES DEL USUARIO ====================

  /**
   * Envía una notificación de prueba para verificar la configuración.
   * 
   * Utiliza el servicio de notificaciones para enviar una notificación de prueba
   * y actualiza las estadísticas después del envío.
   * 
   * @async
   * @function
   */
  const sendTestNotification = async () => {
    try {
      await notificationService.sendTestNotification();
      Alert.alert('✅ Éxito', 'Notificación de prueba enviada');
      await loadStats(); // Actualizar estadísticas
    } catch (error) {
      console.error('Error sending test notification:', error);
      Alert.alert('Error', 'No se pudo enviar la notificación de prueba');
    }
  };

  /**
   * Borra el historial de notificaciones con confirmación del usuario.
   * 
   * Muestra un diálogo de confirmación y, si el usuario acepta, borra
   * todo el historial de notificaciones y actualiza las estadísticas.
   * 
   * @async
   * @function
   */
  const clearHistory = async () => {
    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que quieres borrar el historial de notificaciones?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            try {
              await notificationService.clearNotificationHistory();
              setNotificationHistory([]); // Limpiar historial local
              await loadStats(); // Actualizar estadísticas
              Alert.alert('✅ Éxito', 'Historial borrado');
            } catch (error) {
              Alert.alert('Error', 'No se pudo borrar el historial');
            }
          },
        },
      ]
    );
  };

  /**
   * Alterna entre usar ubicación actual y ciudad específica.
   * 
   * Cambia el modo de ubicación entre automático (GPS) y manual (ciudad específica).
   * 
   * @function
   */
  const toggleLocationMode = () => {
    setUseCurrentLocation(prev => !prev);
  };

  // ==================== FUNCIONES DE UTILIDAD ====================

  /**
   * Formatea un timestamp en una fecha y hora legible.
   * 
   * Convierte un timestamp de JavaScript en una cadena formateada
   * según la configuración regional española.
   * 
   * @function
   * @param {number} timestamp - Timestamp en milisegundos
   * @returns {string} Fecha y hora formateada (DD/MM/YYYY HH:MM)
   * 
   * @example
   * ```typescript
   * formatTime(1640995200000) // "01/01/2022 00:00"
   * ```
   */
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  /**
   * Obtiene el icono apropiado para una categoría de notificación.
   * 
   * Mapea las categorías de notificaciones meteorológicas a sus iconos
   * correspondientes del sistema de iconos SF Symbols.
   * 
   * @function
   * @param {string} category - Categoría de la notificación
   * @returns {string} Nombre del icono SF Symbol
   * 
   * @example
   * ```typescript
   * getCategoryIcon('rain') // 'cloud.rain.fill'
   * getCategoryIcon('temperature') // 'thermometer'
   * ```
   */
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'weather-alert':
        return 'cloud.fill';
      case 'temperature':
        return 'thermometer';
      case 'rain':
        return 'cloud.rain.fill';
      case 'wind':
        return 'wind';
      case 'uv':
        return 'sun.max.fill';
      case 'air-quality':
        return 'leaf.fill';
      default:
        return 'bell.fill';
    }
  };

  // ==================== COMPONENTES DE RENDERIZADO ====================

  /**
   * Renderiza un elemento de configuración con switch.
   * 
   * Crea un componente reutilizable que muestra un icono, título, descripción
   * y un switch para activar/desactivar la configuración.
   * 
   * @function
   * @param {string} title - Título de la configuración
   * @param {string} description - Descripción de la configuración
   * @param {boolean} value - Estado actual del switch
   * @param {(value: boolean) => void} onValueChange - Callback para cambios de estado
   * @param {string} icon - Nombre del icono SF Symbol
   * @param {string} color - Color del icono y switch (por defecto: '#4A90E2')
   * @returns {JSX.Element} Elemento de configuración renderizado
   */
  const renderSettingItem = (
    title: string,
    description: string,
    value: boolean,
    onValueChange: (value: boolean) => void,
    icon: string,
    color: string = '#4A90E2'
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingIcon}>
        <IconSymbol name={icon} size={24} color={color} />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#e9ecef', true: color + '40' }}
        thumbColor={value ? color : '#6c757d'}
      />
    </View>
  );

  // ==================== RENDERIZADO PRINCIPAL ====================

  // Mostrar pantalla de carga mientras se inicializan las configuraciones
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <IconSymbol name="gear" size={48} color="#4A90E2" />
        <Text style={styles.loadingText}>Cargando configuraciones...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        
        {/* ==================== SECCIÓN: CONFIGURACIÓN DE UBICACIÓN ==================== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}> Configuración de Ubicación</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingIcon}>
              <IconSymbol name="location.fill" size={24} color="#4A90E2" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Usar ubicación actual</Text>
              <Text style={styles.settingDescription}>
                {useCurrentLocation 
                  ? `Detectando automáticamente: ${currentLocationName || 'Obteniendo ubicación...'}`
                  : `Usando ciudad seleccionada: ${defaultCity}`
                }
              </Text>
            </View>
            <Switch
              value={useCurrentLocation}
              onValueChange={toggleLocationMode}
              trackColor={{ false: '#e9ecef', true: '#4A90E240' }}
              thumbColor={useCurrentLocation ? '#4A90E2' : '#6c757d'}
            />
          </View>

          {!useCurrentLocation && (
            <View style={styles.cityInputContainer}>
              <Text style={styles.inputLabel}>Ciudad por defecto:</Text>
              <TextInput
                style={styles.cityInput}
                value={defaultCity}
                onChangeText={setDefaultCity}
                placeholder="Ingresa el nombre de la ciudad"
                placeholderTextColor="#6c757d"
              />
              <Text style={styles.inputDescription}>
                Esta ciudad se usará para las notificaciones cuando no se pueda obtener la ubicación actual
              </Text>
            </View>
          )}
        </View>

        {/* ==================== SECCIÓN: CONFIGURACIONES GENERALES ==================== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Configuración General</Text>
          
          {renderSettingItem(
            'Notificaciones Habilitadas',
            'Activar o desactivar todas las notificaciones',
            settings.enabled,
            (value) => updateSettings({ enabled: value }),
            'bell.fill',
            '#4A90E2'
          )}

          {settings.enabled && (
            <>
              {renderSettingItem(
                'Sonido',
                'Reproducir sonido con las notificaciones',
                settings.sound,
                (value) => updateSettings({ sound: value }),
                'speaker.wave.2.fill',
                '#50C878'
              )}

              {renderSettingItem(
                'Vibración',
                'Vibrar el dispositivo con las notificaciones',
                settings.vibration,
                (value) => updateSettings({ vibration: value }),
                'iphone.radiowaves.left.and.right',
                '#FF6B6B'
              )}
            </>
          )}
        </View>

        {/* ==================== SECCIÓN: INTERVALO DE VERIFICACIÓN ==================== */}
        {settings.enabled && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⏰ Frecuencia de Verificación</Text>
            <View style={styles.intervalContainer}>
              <Text style={styles.intervalLabel}>Verificar cada:</Text>
              <View style={styles.intervalButtons}>
                {[15, 30, 60, 120].map((minutes) => (
                  <TouchableOpacity
                    key={minutes}
                    style={[
                      styles.intervalButton,
                      settings.checkInterval === minutes && styles.intervalButtonActive,
                    ]}
                    onPress={() => updateSettings({ checkInterval: minutes })}
                  >
                    <Text
                      style={[
                        styles.intervalButtonText,
                        settings.checkInterval === minutes && styles.intervalButtonTextActive,
                      ]}
                    >
                      {minutes < 60 ? `${minutes}m` : `${minutes / 60}h`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* ==================== SECCIÓN: HORAS SILENCIOSAS ==================== */}
        {settings.enabled && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🌙 Horas Silenciosas</Text>
            
            {renderSettingItem(
              'Activar Horas Silenciosas',
              'No enviar notificaciones durante ciertas horas',
              settings.quietHours.enabled,
              (value) => updateSettings({ quietHours: { ...settings.quietHours, enabled: value } }),
              'moon.fill',
              '#9C88FF'
            )}

            {settings.quietHours.enabled && (
              <TouchableOpacity
                style={styles.quietHoursButton}
                onPress={() => setShowQuietHours(true)}
              >
                <IconSymbol name="clock.fill" size={20} color="#9C88FF" />
                <Text style={styles.quietHoursText}>
                  {settings.quietHours.start} - {settings.quietHours.end}
                </Text>
                <IconSymbol name="chevron.right" size={16} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ==================== SECCIÓN: CATEGORÍAS DE NOTIFICACIONES ==================== */}
        {settings.enabled && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📂 Categorías de Alertas</Text>
            
            {renderSettingItem(
              'Alertas Meteorológicas',
              'Condiciones climáticas generales',
              settings.categories.weather,
              (value) => updateSettings({ categories: { ...settings.categories, weather: value } }),
              'cloud.fill',
              '#4A90E2'
            )}

            {renderSettingItem(
              'Temperatura',
              'Alertas de temperatura alta o baja',
              settings.categories.temperature,
              (value) => updateSettings({ categories: { ...settings.categories, temperature: value } }),
              'thermometer',
              '#FF6B6B'
            )}

            {renderSettingItem(
              'Lluvia',
              'Alertas de precipitación',
              settings.categories.rain,
              (value) => updateSettings({ categories: { ...settings.categories, rain: value } }),
              'cloud.rain.fill',
              '#4ECDC4'
            )}

            {renderSettingItem(
              'Viento',
              'Alertas de viento fuerte',
              settings.categories.wind,
              (value) => updateSettings({ categories: { ...settings.categories, wind: value } }),
              'wind',
              '#FFD93D'
            )}

            {renderSettingItem(
              'Índice UV',
              'Alertas de radiación ultravioleta',
              settings.categories.uv,
              (value) => updateSettings({ categories: { ...settings.categories, uv: value } }),
              'sun.max.fill',
              '#FF8A65'
            )}

            {renderSettingItem(
              'Calidad del Aire',
              'Alertas de contaminación del aire',
              settings.categories.airQuality,
              (value) => updateSettings({ categories: { ...settings.categories, airQuality: value } }),
              'leaf.fill',
              '#6BCF7F'
            )}
          </View>
        )}

        {/* ==================== SECCIÓN: ESTADÍSTICAS ==================== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Estadísticas</Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalSent}</Text>
              <Text style={styles.statLabel}>Total Enviadas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.todaySent}</Text>
              <Text style={styles.statLabel}>Hoy</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.categoriesEnabled}</Text>
              <Text style={styles.statLabel}>Categorías Activas</Text>
            </View>
          </View>

          {stats.lastSent && (
            <Text style={styles.lastSentText}>
              Última notificación: {formatTime(stats.lastSent)}
            </Text>
          )}
        </View>

        {/* ==================== SECCIÓN: ACCIONES ==================== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔧 Acciones</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={sendTestNotification}>
            <IconSymbol name="paperplane.fill" size={20} color="#4A90E2" />
            <Text style={styles.actionButtonText}>Enviar Notificación de Prueba</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              loadHistory();
              setShowHistory(true);
            }}
          >
            <IconSymbol name="clock.arrow.circlepath" size={20} color="#50C878" />
            <Text style={styles.actionButtonText}>Ver Historial</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, styles.dangerButton]} onPress={clearHistory}>
            <IconSymbol name="trash.fill" size={20} color="#FF6B6B" />
            <Text style={[styles.actionButtonText, styles.dangerButtonText]}>Borrar Historial</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ==================== MODAL: HISTORIAL DE NOTIFICACIONES ==================== */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={showHistory}
        onRequestClose={() => setShowHistory(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowHistory(false)}>
              <IconSymbol name="xmark" size={24} color="#2c3e50" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Historial de Notificaciones</Text>
            <View style={styles.placeholder} />
          </View>
          
          <ScrollView style={styles.historyContainer}>
            {notificationHistory.length === 0 ? (
              <View style={styles.emptyHistory}>
                <IconSymbol name="bell.slash" size={48} color="#adb5bd" />
                <Text style={styles.emptyHistoryText}>No hay notificaciones en el historial</Text>
              </View>
            ) : (
              notificationHistory.map((notification) => (
                <View key={notification.id} style={styles.historyItem}>
                  <View style={styles.historyIcon}>
                    <IconSymbol
                      name={getCategoryIcon(notification.category)}
                      size={20}
                      color="#4A90E2"
                    />
                  </View>
                  <View style={styles.historyContent}>
                    <Text style={styles.historyTitle}>{notification.title}</Text>
                    <Text style={styles.historyBody}>{notification.body}</Text>
                    <Text style={styles.historyTime}>{formatTime(notification.timestamp)}</Text>
                  </View>
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(notification.priority) }]}>
                    <Text style={styles.priorityText}>{notification.priority.toUpperCase()}</Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

// ==================== FUNCIONES AUXILIARES ====================

/**
 * Obtiene el color apropiado según la prioridad de la notificación.
 * 
 * Mapea los niveles de prioridad de las notificaciones a colores específicos
 * para proporcionar una indicación visual clara de la importancia.
 * 
 * @function
 * @param {string} priority - Nivel de prioridad ('high', 'normal', 'low')
 * @returns {string} Código de color hexadecimal
 * 
 * @example
 * ```typescript
 * getPriorityColor('high')   // '#FF6B6B' (rojo)
 * getPriorityColor('normal') // '#4A90E2' (azul)
 * getPriorityColor('low')    // '#6c757d' (gris)
 * ```
 */
const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return '#FF6B6B';    // Rojo para alta prioridad
    case 'normal':
      return '#4A90E2';    // Azul para prioridad normal
    case 'low':
      return '#6c757d';    // Gris para baja prioridad
    default:
      return '#4A90E2';    // Azul por defecto
  }
};

// ==================== ESTILOS DEL COMPONENTE ====================

/**
 * Estilos para el componente ConfiguracionNotificaciones.
 * 
 * Define todos los estilos necesarios para la interfaz de configuración,
 * incluyendo contenedores, secciones, elementos de configuración, modales,
 * botones, estadísticas y elementos del historial.
 * 
 * Utiliza un esquema de colores consistente y espaciado uniforme para
 * mantener una experiencia de usuario coherente.
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6c757d',
  },
  scrollContainer: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: '#6c757d',
  },
  intervalContainer: {
    paddingVertical: 8,
  },
  intervalLabel: {
    fontSize: 16,
    color: '#2c3e50',
    marginBottom: 12,
  },
  intervalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  intervalButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  intervalButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  intervalButtonText: {
    fontSize: 14,
    color: '#6c757d',
    fontWeight: '600',
  },
  intervalButtonTextActive: {
    color: '#fff',
  },
  quietHoursButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginTop: 8,
  },
  quietHoursText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#2c3e50',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 8,
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    minWidth: 80,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  statLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 4,
  },
  lastSentText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6c757d',
    marginTop: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginVertical: 4,
  },
  actionButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '500',
  },
  dangerButton: {
    backgroundColor: '#fff5f5',
  },
  dangerButtonText: {
    color: '#FF6B6B',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
  },
  placeholder: {
    width: 24,
  },
  cityInputContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 8,
    fontWeight: '500',
  },
  cityInput: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
    color: '#2c3e50',
  },
  inputDescription: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 6,
    lineHeight: 16,
  },
  historyContainer: {
    flex: 1,
    padding: 16,
  },
  emptyHistory: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyHistoryText: {
    marginTop: 16,
    fontSize: 16,
    color: '#adb5bd',
    textAlign: 'center',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 2,
  },
  historyBody: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 4,
  },
  historyTime: {
    fontSize: 12,
    color: '#adb5bd',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
});