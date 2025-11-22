import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { theme } from '../theme';
import { RootStackParamList } from '../types/navigation';

type WelcomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;

interface Props {
  navigation: WelcomeScreenNavigationProp;
}

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Garden Guardian</Text>
          <Text style={styles.subtitle}>
            Sistema Inteligente de Riego
          </Text>
        </View>

        <View style={styles.imageContainer}>
          {/* Placeholder for an image/illustration */}
          <View style={styles.placeholderImage}>
            <Text style={styles.iconText}>🌱</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.description}>
            Controla tus zonas de riego, programa automatizaciones y monitorea tus plantas desde cualquier lugar.
          </Text>
          
          <Button
            title="Comenzar Configuración"
            onPress={() => navigation.navigate('BLEScan')}
            style={styles.button}
          />
          
          <Button
            title="Ir al Dashboard (Demo)"
            variant="outline"
            onPress={() => navigation.navigate('ZonesList')}
            style={styles.secondaryButton}
          />
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.primary,
    marginBottom: theme.spacing.s,
    textAlign: 'center',
  },
  subtitle: {
    ...theme.typography.h3,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  placeholderImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 64,
  },
  footer: {
    gap: theme.spacing.m,
  },
  description: {
    ...theme.typography.body,
    textAlign: 'center',
    color: theme.colors.text,
    marginBottom: theme.spacing.l,
  },
  button: {
    width: '100%',
  },
  secondaryButton: {
    width: '100%',
    marginTop: theme.spacing.s,
  },
});

