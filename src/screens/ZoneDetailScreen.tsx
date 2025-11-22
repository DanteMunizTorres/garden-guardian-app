import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { theme } from '../theme';
import { RootStackParamList } from '../types/navigation';

type ZoneDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ZoneDetail'>;
type ZoneDetailScreenRouteProp = RouteProp<RootStackParamList, 'ZoneDetail'>;

interface Props {
  navigation: ZoneDetailScreenNavigationProp;
  route: ZoneDetailScreenRouteProp;
}

// Mock Data (In a real app, fetch by ID)
const MOCK_ZONE_DETAIL = {
  id: '1',
  name: 'Jardín Frontal',
  plants: ['Rosas', 'Lavanda'],
  state: false,
  soil_moisture: 65,
  pin_sensor: 34,
  pin_output: 23,
  automations: [
    { id: '1', start_time: [8, 0, 0, 0], end_time: [8, 15, 0, 0], weekday: 1 }, // Lunes 8:00 - 8:15
    { id: '2', start_time: [18, 30, 0, 0], end_time: [18, 45, 0, 0], weekday: 3 }, // Miércoles 18:30 - 18:45
  ],
};

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const ZoneDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { zoneId } = route.params;
  const [zone, setZone] = useState(MOCK_ZONE_DETAIL);
  const [isWatering, setIsWatering] = useState(zone.state);

  const toggleWatering = () => {
    setIsWatering(!isWatering);
    // Mock API call
  };

  const handleDelete = () => {
    Alert.alert(
      "Eliminar Zona",
      "¿Estás seguro de que quieres eliminar esta zona?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Eliminar", 
          style: "destructive",
          onPress: () => navigation.goBack() 
        }
      ]
    );
  };

  const formatTime = (time: number[]) => {
    const [h, m] = time;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{zone.name}</Text>
          <Button
            title="Editar"
            variant="outline"
            onPress={() => navigation.navigate('ZoneForm', { zoneId })}
            style={styles.editButton}
            textStyle={{ fontSize: 14 }}
          />
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Estado Actual</Text>
          <View style={styles.statusRow}>
            <View style={styles.statusItem}>
              <Text style={styles.label}>Riego</Text>
              <Text style={[styles.value, isWatering ? styles.active : styles.inactive]}>
                {isWatering ? 'ACTIVO' : 'INACTIVO'}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.label}>Humedad</Text>
              <Text style={styles.value}>{zone.soil_moisture}%</Text>
            </View>
          </View>
          
          <Button
            title={isWatering ? "Detener Riego" : "Iniciar Riego Manual"}
            onPress={toggleWatering}
            variant={isWatering ? 'danger' : 'primary'}
            style={styles.controlButton}
          />
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Plantas</Text>
          <View style={styles.plantsContainer}>
            {zone.plants.map((plant, index) => (
              <View key={index} style={styles.plantTag}>
                <Text style={styles.plantText}>{plant}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeader}>Automatizaciones</Text>
            <Button
              title="+ Agregar"
              variant="outline"
              onPress={() => navigation.navigate('AutomationForm', { zoneId })}
              style={styles.addAutoButton}
              textStyle={{ fontSize: 12 }}
            />
          </View>

          {zone.automations.map((auto) => (
            <Card key={auto.id} style={styles.automationCard}>
              <View style={styles.autoRow}>
                <View>
                  <Text style={styles.autoTime}>
                    {formatTime(auto.start_time)} - {formatTime(auto.end_time)}
                  </Text>
                  <Text style={styles.autoDay}>{DAYS[auto.weekday]}</Text>
                </View>
                <View style={styles.autoActions}>
                    {/* Edit/Delete icons could go here */}
                </View>
              </View>
            </Card>
          ))}
        </View>

        <Button
          title="Eliminar Zona"
          variant="danger"
          onPress={handleDelete}
          style={styles.deleteButton}
        />
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.m,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
    flex: 1,
  },
  editButton: {
    height: 36,
    paddingHorizontal: theme.spacing.m,
  },
  sectionTitle: {
    ...theme.typography.h3,
    marginBottom: theme.spacing.m,
    color: theme.colors.text,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.m,
  },
  statusItem: {
    alignItems: 'center',
  },
  label: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.xs,
  },
  value: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  active: {
    color: theme.colors.primary,
  },
  inactive: {
    color: theme.colors.gray,
  },
  controlButton: {
    marginTop: theme.spacing.s,
  },
  section: {
    marginTop: theme.spacing.l,
  },
  sectionHeader: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.s,
  },
  plantsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
  },
  plantTag: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.l,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  plantText: {
    color: theme.colors.textSecondary,
  },
  addAutoButton: {
    height: 32,
    paddingHorizontal: theme.spacing.s,
  },
  automationCard: {
    marginBottom: theme.spacing.s,
    padding: theme.spacing.m,
  },
  autoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  autoTime: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
  },
  autoDay: {
    color: theme.colors.textSecondary,
  },
  autoActions: {
    flexDirection: 'row',
  },
  deleteButton: {
    marginTop: theme.spacing.xxl,
  },
});

