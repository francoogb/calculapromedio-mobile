import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Svg from 'react-native-svg';
import { SemanaEstudio } from '@/components/calendario-estudio';
import { InsigniasPerfil } from '@/components/ruta/insignias-perfil';
import { MedallasPerfil } from '@/components/ruta/medallas-perfil';
import { PaisajeZona } from '@/components/ruta/paisaje-zona';
import { Colors, ContenidoCentrado, MaxContentWidth, Spacing } from '@/constants/theme';
import { CampanaNotificaciones } from '@/components/notificaciones/campana';
import { useSesion } from '@/context/sesion';
import { ApiError } from '@/lib/api';
import { getFavoritos, getHistorial } from '@/lib/storage';
import { degradadoAvatar, iniciales } from '@/lib/avatar';
import { getDiasDeUso, getEjerciciosResueltosCount } from '@/lib/user';
const colors = Colors.dark;

const URL_CONTACTO = 'https://calculapromedio.cl/contacto';

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { usuario, cerrarSesion, eliminarCuenta } = useSesion();

  const [favoritosCount, setFavoritosCount] = useState(0);
  const [historialCount, setHistorialCount] = useState(0);
  const [ejerciciosCount, setEjerciciosCount] = useState(0);
  const [diasUso, setDiasUso] = useState(1);

  const cargarDatos = useCallback(async () => {
    const favs = await getFavoritos();
    setFavoritosCount(favs.length);

    const hist = await getHistorial();
    setHistorialCount(hist.length);

    const ej = await getEjerciciosResueltosCount();
    setEjerciciosCount(ej);

    const d = await getDiasDeUso();
    setDiasUso(d);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [cargarDatos])
  );

  const confirmarCerrarSesion = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que deseas cerrar tu sesión en este dispositivo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            await cerrarSesion();
            Alert.alert('Sesión cerrada', 'Has cerrado sesión con éxito.');
          },
        },
      ]
    );
  };

  /** Eliminar la cuenta es irreversible: se borra en el servidor (requisito de Google Play). */
  const confirmarEliminarCuenta = () => {
    Alert.alert(
      'Eliminar cuenta',
      'Esta acción es definitiva: se eliminará tu cuenta de CalculaPromedio (web y app) y no podrás recuperarla.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar mi cuenta',
          style: 'destructive',
          onPress: async () => {
            try {
              await eliminarCuenta();
              router.replace('/');
              Alert.alert('Cuenta eliminada', 'Tu cuenta fue eliminada con éxito.');
            } catch (e) {
              Alert.alert(
                'No se pudo eliminar',
                e instanceof ApiError ? e.message : 'Revisa tu conexión e inténtalo de nuevo.'
              );
            }
          },
        },
      ]
    );
  };

  // Sin cuenta no hay nombre ni correo que mostrar: se presenta como invitado
  const nombreMostrado = usuario?.nombre ?? 'Cuenta de invitado';
  const emailMostrado = usuario?.email ?? '';
  const textoRacha = usuario
    ? usuario.racha > 0
      ? `Racha de ${usuario.racha} ${usuario.racha === 1 ? 'día' : 'días'}`
      : 'Empieza tu racha'
    : 'Sin cuenta';

  /** Abre el menú de compartir del teléfono con un mensaje para invitar a un compañero. */
  const compartirApp = async () => {
    try {
      await Share.share({
        message:
          'Calcula tu promedio, tu NEM y tu puntaje PAES con CalculaPromedio: https://calculapromedio.cl',
      });
    } catch {
      // El usuario cerró el menú o el teléfono no pudo abrirlo: no hay nada que avisar
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      {/* TOP BAR: Logo + CalculaPromedio + Settings */}
      <View style={[styles.topBar, { paddingTop: insets.top + Spacing.two }]}>
        <View style={styles.topBarContenido}>
          <View style={styles.brandGroup}>
            <Image
              source={require('../../assets/images/icon1.png')}
              style={styles.logoMark}
              resizeMode="contain"
            />
            <Text style={styles.brandTitle}>CalculaPromedio</Text>
          </View>

          <CampanaNotificaciones />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, ContenidoCentrado, { paddingBottom: Spacing.five }]}
        showsVerticalScrollIndicator={false}>
        {/* HERO CARD DE PERFIL */}
        <LinearGradient
          colors={['#29264e', '#19243b', '#121b30']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}>
          <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" viewBox="0 0 360 140" preserveAspectRatio="xMaxYMax meet" opacity={0.42}>
              <PaisajeZona ancho={360} y={26} zona={2} espejo />
            </Svg>
          </View>

          <View style={styles.heroContentRow}>
            {/* Avatar: iniciales con cuenta; ícono de persona sin cuenta (no hay nombre) */}
            <View style={styles.avatarWrapper}>
              <LinearGradient
                colors={usuario ? degradadoAvatar(usuario.email ?? usuario.nombre) : ['#6366f1', '#3b82f6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatarCircle}>
                {usuario ? (
                  <Text style={styles.avatarIniciales}>{iniciales(usuario.nombre, usuario.email)}</Text>
                ) : (
                  <Ionicons name="person" size={34} color="#e2e8f0" />
                )}
              </LinearGradient>
              {usuario && (
                <Pressable
                  onPress={() => Alert.alert('Cambiar foto', 'Pronto podrás subir tu foto de perfil personalizada.')}
                  hitSlop={6}
                  style={styles.cameraBadge}>
                  <Ionicons name="camera" size={13} color="#ffffff" />
                </Pressable>
              )}
            </View>

            {/* Datos de usuario */}
            <View style={styles.userInfoCol}>
              {usuario ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Editar perfil"
                  onPress={() => router.push('/editar-perfil')}
                  style={styles.nameRow}>
                  <Text style={styles.userName}>{nombreMostrado}</Text>
                  <Ionicons name="pencil" size={14} color="#94a3b8" />
                </Pressable>
              ) : (
                <View style={styles.nameRow}>
                  <Text style={styles.userName}>{nombreMostrado}</Text>
                </View>
              )}

              {emailMostrado ? <Text style={styles.userEmail}>{emailMostrado}</Text> : null}

              {/* Insignia de racha (o "Invitado" sin cuenta) */}
              <View style={styles.rachaBadge}>
                <Ionicons name={usuario ? 'flame' : 'person-outline'} size={12} color="#fb923c" />
                <Text style={styles.rachaBadgeTexto}>{textoRacha}</Text>
              </View>
            </View>

          </View>
        </LinearGradient>

        <View style={styles.accountSection}>
          <Text style={styles.sectionHeaderTitle}>Mi actividad</Text>
          <View style={styles.activityPanel}>
            {([
              ['checkmark-circle-outline', ejerciciosCount, 'Ejercicios resueltos'],
              ['calculator-outline', historialCount, 'Calculadoras utilizadas'],
              ['heart-outline', favoritosCount, 'Favoritos guardados'],
              ['calendar-outline', diasUso, 'Días de uso'],
            ] as const).map(([icono, valor, etiqueta], indice) => (
              <View
                key={etiqueta}
                style={[styles.activityRow, indice > 0 && styles.activityDivider]}
                accessible
                accessibilityLabel={`${etiqueta}: ${valor}`}>
                <Ionicons name={icono} size={19} color="#b9adff" />
                <Text style={styles.activityLabel}>{etiqueta}</Text>
                <Text style={styles.activityValue}>{valor}</Text>
              </View>
            ))}
          </View>
        </View>

        {usuario && <SemanaEstudio key={`semana-${usuario.id}`} />}
        {usuario && <InsigniasPerfil key={`insignias-${usuario.id}`} />}
        {usuario && <MedallasPerfil key={usuario.id} />}

        <Pressable accessibilityRole="button" onPress={compartirApp}
          style={({ pressed }) => [styles.compartirCard, pressed && { opacity: 0.8 }]}>
          <Ionicons name="share-social-outline" size={22} color="#b9adff" />
          <Text style={styles.compartirTitulo}>Invita a un compañero</Text>
          <Ionicons name="chevron-forward" size={18} color="#b9adff" />
        </Pressable>

        {/* SECCIÓN: MI CUENTA */}
        <View style={styles.accountSection}>
          <Text style={styles.sectionHeaderTitle}>Mi cuenta</Text>

          <View style={styles.menuCard}>
            {/* 1. Mis favoritos */}
            <Pressable
              onPress={() => router.push('/favoritos')}
              style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.75 : 1 }]}>
              <View style={[styles.menuIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.15)' }]}>
                <Ionicons name="heart" size={20} color="#f43f5e" />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Mis favoritos</Text>
                <Text style={styles.menuDesc}>Ver calculadoras y ejercicios guardados</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </Pressable>

            {/* 2. Historial */}
            <Pressable
              onPress={() => router.push('/favoritos')}
              style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.75 : 1 }]}>
              <View style={[styles.menuIconBox, { backgroundColor: 'rgba(99, 102, 241, 0.15)' }]}>
                <Ionicons name="time" size={20} color="#818cf8" />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Historial</Text>
                <Text style={styles.menuDesc}>Ver mis últimos cálculos y ejercicios</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </Pressable>

            {/* 3. Configuración */}
            <Pressable
              onPress={() => Alert.alert('Configuración', 'Opciones de tema, notificaciones y recordatorios diarios.')}
              style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.75 : 1 }]}>
              <View style={[styles.menuIconBox, { backgroundColor: 'rgba(6, 182, 212, 0.15)' }]}>
                <Ionicons name="settings" size={20} color="#06b6d4" />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Configuración</Text>
                <Text style={styles.menuDesc}>Notificaciones, tema y más</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </Pressable>

            {/* 4. Ayuda y soporte */}
            <Pressable
              onPress={() => WebBrowser.openBrowserAsync(URL_CONTACTO)}
              style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.75 : 1 }]}>
              <View style={[styles.menuIconBox, { backgroundColor: 'rgba(20, 184, 166, 0.15)' }]}>
                <Ionicons name="help-circle" size={20} color="#14b8a6" />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Ayuda y soporte</Text>
                <Text style={styles.menuDesc}>Preguntas frecuentes y contacto</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </Pressable>

            {/* 5. Políticas y términos */}
            <Pressable
              onPress={() => router.push('/politicas')}
              style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.75 : 1 }]}>
              <View style={[styles.menuIconBox, { backgroundColor: 'rgba(139, 92, 246, 0.15)' }]}>
                <Ionicons name="shield-checkmark" size={20} color="#8b5cf6" />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Políticas y términos</Text>
                <Text style={styles.menuDesc}>Privacidad y condiciones de uso</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </Pressable>
          </View>

          {/* Un solo botón de cuenta: cerrar sesión si hay sesión, crear cuenta si no */}
          {usuario ? (
            <>
              <Pressable
                onPress={confirmarCerrarSesion}
                style={({ pressed }) => [
                  styles.logoutCard,
                  { opacity: pressed ? 0.8 : 1 },
                ]}>
                <View style={styles.loginIconBoxCrear}>
                  <Ionicons name="log-out" size={20} color="#a78bfa" />
                </View>
                <Text style={styles.loginTextCrear}>Cerrar sesión</Text>
              </Pressable>

              {/* Botón Eliminar Cuenta */}
              <Pressable
                onPress={confirmarEliminarCuenta}
                style={({ pressed }) => [
                  styles.logoutCard,
                  { opacity: pressed ? 0.8 : 1 },
                ]}>
                <View style={styles.logoutIconBox}>
                  <Ionicons name="trash" size={20} color="#ef4444" />
                </View>
                <Text style={styles.logoutText}>Eliminar mi cuenta</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              onPress={() => router.push('/registro')}
              style={({ pressed }) => [
                styles.logoutCard,
                { opacity: pressed ? 0.8 : 1 },
              ]}>
              <View style={styles.loginIconBoxCrear}>
                <Ionicons name="person-add" size={20} color="#a78bfa" />
              </View>
              <Text style={styles.loginTextCrear}>Crear cuenta gratis</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    paddingBottom: Spacing.two,
  },
  topBarContenido: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoMark: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  brandTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  heroCard: {
    borderRadius: 22,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
    position: 'relative',
  },
  heroContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: 'rgba(99, 102, 241, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#3b82f6',
    borderWidth: 2,
    borderColor: '#090d24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIniciales: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  userInfoCol: {
    flex: 1,
    marginLeft: 14,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    flexShrink: 1,
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  userEmail: {
    color: '#94a3b8',
    fontSize: 13,
    marginBottom: 4,
  },
  rachaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(251, 146, 60, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(251, 146, 60, 0.3)',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  rachaBadgeTexto: {
    color: '#fb923c',
    fontSize: 11,
    fontWeight: '700',
  },
  activityPanel: {
    backgroundColor: '#181e30',
    borderColor: '#31394f',
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 16,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  activityDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#38405a' },
  activityLabel: { flex: 1, color: '#ced6e6', fontSize: 14, lineHeight: 20 },
  activityValue: { color: colors.text, fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  compartirCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16,
    backgroundColor: '#24233c', borderRadius: 16, borderWidth: 1, borderColor: '#413b60',
  },
  compartirTitulo: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '700' },
  accountSection: {
    gap: 10,
    marginTop: 4,
  },
  sectionHeaderTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 2,
  },
  menuCard: {
    backgroundColor: '#181e30',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
    gap: 2,
  },
  menuTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  menuDesc: {
    color: '#adb9cf',
    fontSize: 13,
  },
  logoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#181e30',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#343b56',
    marginTop: 4,
  },
  logoutIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '700',
  },
  loginIconBoxCrear: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(167, 139, 250, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginTextCrear: {
    color: '#a78bfa',
    fontSize: 14,
    fontWeight: '700',
  },
});
