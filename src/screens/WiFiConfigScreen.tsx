import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { theme } from '../theme';
import { RootStackParamList } from '../types/navigation';

type WiFiConfigScreenNavigationProp = StackNavigationProp<RootStackParamList, 'WiFiConfig'>;
type WiFiConfigScreenRouteProp = RouteProp<RootStackParamList, 'WiFiConfig'>;

interface Props {
  navigation: WiFiConfigScreenNavigationProp;
  route: WiFiConfigScreenRouteProp;
}

const wifiConfigSchema = z.object({
  pin: z.string().length(4, 'El PIN debe tener 4 dígitos'),
  ssid: z.string().min(1, 'El SSID es requerido').max(32),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
});

type WiFiConfigFormData = z.infer<typeof wifiConfigSchema>;

export const WiFiConfigScreen: React.FC<Props> = ({ navigation, route }) => {
  const { deviceName } = route.params;
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [progress, setProgress] = useState(0);

  const { control, handleSubmit, formState: { errors } } = useForm<WiFiConfigFormData>({
    resolver: zodResolver(wifiConfigSchema),
    defaultValues: {
      pin: '1234',
      ssid: '',
      password: '',
    },
  });

  const onSubmit = async (data: WiFiConfigFormData) => {
    setIsConfiguring(true);
    setProgress(0);

    // Mock Configuration Process
    try {
      // Simulate sending chunks
      for (let i = 0; i <= 100; i += 20) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setProgress(i / 100);
      }

      Alert.alert(
        "Configuración Exitosa",
        "El dispositivo se ha configurado correctamente y se conectará a la red WiFi.",
        [
          {
            text: "Ir al Dashboard",
            onPress: () => navigation.reset({
              index: 0,
              routes: [{ name: 'ZonesList' }],
            }),
          },
        ]
      );

    } catch (error) {
      Alert.alert("Error", "Hubo un problema al configurar el dispositivo.");
    } finally {
      setIsConfiguring(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Configurar WiFi</Text>
        <Text style={styles.subtitle}>
          Conectando a: {deviceName}
        </Text>
      </View>

      <View style={styles.form}>
        <Controller
          control={control}
          name="pin"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="PIN del Dispositivo"
              placeholder="1234"
              keyboardType="numeric"
              maxLength={4}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.pin?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="ssid"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Nombre de la Red WiFi (SSID)"
              placeholder="MiRedWiFi"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.ssid?.message}
              autoCapitalize="none"
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Contraseña WiFi"
              placeholder="********"
              secureTextEntry
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.password?.message}
              autoCapitalize="none"
            />
          )}
        />
      </View>

      {isConfiguring && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Enviando configuración... {Math.round(progress * 100)}%</Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <Button
          title={isConfiguring ? "Configurando..." : "Configurar Dispositivo"}
          onPress={handleSubmit(onSubmit)}
          disabled={isConfiguring}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.l,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  form: {
    flex: 1,
  },
  footer: {
    marginTop: theme.spacing.l,
  },
  progressContainer: {
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.m,
  },
  progressText: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
  },
});

