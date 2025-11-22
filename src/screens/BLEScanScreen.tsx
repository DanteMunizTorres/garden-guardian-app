import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { theme } from '../theme';
import { RootStackParamList } from '../types/navigation';

type BLEScanScreenNavigationProp = StackNavigationProp<RootStackParamList, 'BLEScan'>;

interface Props {
  navigation: BLEScanScreenNavigationProp;
}

// Mock device type
interface Device {
  id: string;
  name: string;
  rssi: number;
}

export const BLEScanScreen: React.FC<Props> = ({ navigation }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [devices, setDevices] = useState<Device[]>([]);

  const startScan = () => {
    setIsScanning(true);
    setDevices([]); // Clear list
    
    // Mock scanning
    setTimeout(() => {
      setDevices([
        { id: '1', name: 'Guardian', rssi: -65 },
        { id: '2', name: 'Other Device', rssi: -80 },
        { id: '3', name: 'Guardian', rssi: -55 },
      ]);
      setIsScanning(false);
    }, 2000);
  };

  useEffect(() => {
    startScan();
  }, []);

  const renderItem = ({ item }: { item: Device }) => (
    <TouchableOpacity
      style={styles.deviceItem}
      onPress={() => {
        if (item.name === 'Guardian') {
          navigation.navigate('WiFiConfig', { deviceId: item.id, deviceName: item.name });
        } else {
            // Maybe alert that this is not a valid device
        }
      }}
      disabled={item.name !== 'Guardian'} // Only allow clicking Guardian devices
    >
      <View style={styles.deviceInfo}>
        <Text style={[styles.deviceName, item.name !== 'Guardian' && styles.disabledText]}>
          {item.name || 'Unknown Device'}
        </Text>
        <Text style={styles.deviceId}>{item.id}</Text>
      </View>
      <View style={styles.signalContainer}>
        <Text style={styles.rssi}>{item.rssi} dBm</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Buscar Dispositivos</Text>
        <Text style={styles.subtitle}>
          Selecciona tu dispositivo "Guardian" para configurarlo.
        </Text>
      </View>

      <FlatList
        data={devices}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isScanning} onRefresh={startScan} colors={[theme.colors.primary]} />
        }
        ListEmptyComponent={
          !isScanning ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No se encontraron dispositivos.</Text>
              <Button title="Escanear de nuevo" onPress={startScan} variant="outline" style={styles.scanButton} />
            </View>
          ) : null
        }
      />

      <View style={styles.footer}>
        <Button
          title={isScanning ? "Escaneando..." : "Escanear"}
          onPress={startScan}
          disabled={isScanning}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: theme.spacing.m,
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
  listContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xl,
  },
  deviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius.m,
    marginBottom: theme.spacing.s,
    ...theme.shadows.default,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    ...theme.typography.h3,
    fontSize: 18,
    color: theme.colors.text,
  },
  disabledText: {
    color: theme.colors.gray,
  },
  deviceId: {
    ...theme.typography.caption,
    marginTop: theme.spacing.xs,
  },
  signalContainer: {
    marginLeft: theme.spacing.m,
  },
  rssi: {
    ...theme.typography.caption,
    fontWeight: 'bold',
    color: theme.colors.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  emptyText: {
    ...theme.typography.body,
    color: theme.colors.gray,
    marginBottom: theme.spacing.m,
  },
  scanButton: {
    minWidth: 150,
  },
  footer: {
    paddingTop: theme.spacing.m,
  },
});

