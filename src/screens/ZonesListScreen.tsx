import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Card } from '../components/Card';
import { theme } from '../theme';
import { RootStackParamList } from '../types/navigation';

type ZonesListScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ZonesList'>;

interface Props {
  navigation: ZonesListScreenNavigationProp;
}

// Mock Data
const MOCK_ZONES = [
  {
    id: '1',
    name: 'Jardín Frontal',
    plants: ['Rosas', 'Lavanda'],
    state: true,
    soil_moisture: 65,
    is_sector: true,
  },
  {
    id: '2',
    name: 'Maceta Balcón',
    plants: ['Albahaca'],
    state: false,
    soil_moisture: 40,
    is_sector: false,
  },
  {
    id: '3',
    name: 'Huerto',
    plants: ['Tomates', 'Lechugas', 'Zanahorias'],
    state: false,
    soil_moisture: null,
    is_sector: true,
  },
];

export const ZonesListScreen: React.FC<Props> = ({ navigation }) => {
  const [zones, setZones] = useState(MOCK_ZONES);

  const renderItem = ({ item }: { item: typeof MOCK_ZONES[0] }) => (
    <Card
      onPress={() => navigation.navigate('ZoneDetail', { zoneId: item.id })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.zoneName}>{item.name}</Text>
        <View style={[styles.statusBadge, item.state ? styles.statusActive : styles.statusInactive]}>
          <Text style={styles.statusText}>{item.state ? 'Riego Activo' : 'Inactivo'}</Text>
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <Text style={styles.infoText}>
          <Text style={styles.label}>Tipo: </Text>
          {item.is_sector ? 'Sector' : 'Individual'}
        </Text>
        <Text style={styles.infoText} numberOfLines={1}>
          <Text style={styles.label}>Plantas: </Text>
          {item.plants.join(', ')}
        </Text>
        <Text style={styles.infoText}>
          <Text style={styles.label}>Humedad: </Text>
          {item.soil_moisture ? `${item.soil_moisture}%` : 'N/A'}
        </Text>
      </View>
    </Card>
  );

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Mis Zonas</Text>
      </View>

      <FlatList
        data={zones}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay zonas configuradas.</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('ZoneForm', {})}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.m,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  listContent: {
    paddingBottom: 80, // Space for FAB
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.s,
  },
  zoneName: {
    ...theme.typography.h3,
    color: theme.colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.s,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.round,
  },
  statusActive: {
    backgroundColor: theme.colors.primary,
  },
  statusInactive: {
    backgroundColor: theme.colors.lightGray,
  },
  statusText: {
    color: theme.colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardBody: {
    gap: 4,
  },
  infoText: {
    ...theme.typography.body,
    color: theme.colors.text,
  },
  label: {
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  emptyContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    color: theme.colors.gray,
  },
  fab: {
    position: 'absolute',
    bottom: theme.spacing.l,
    right: theme.spacing.l,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.default,
  },
  fabIcon: {
    fontSize: 32,
    color: theme.colors.white,
    marginTop: -2,
  },
});

