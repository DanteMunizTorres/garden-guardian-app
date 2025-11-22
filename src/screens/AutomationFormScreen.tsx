import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { theme } from '../theme';
import { RootStackParamList } from '../types/navigation';

type AutomationFormScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AutomationForm'>;
type AutomationFormScreenRouteProp = RouteProp<RootStackParamList, 'AutomationForm'>;

interface Props {
  navigation: AutomationFormScreenNavigationProp;
  route: AutomationFormScreenRouteProp;
}

const automationSchema = z.object({
  startTime: z.date(),
  endTime: z.date(),
  weekday: z.number().min(0).max(6),
}).refine((data) => {
  return data.endTime > data.startTime;
}, {
  message: "La hora de fin debe ser posterior a la hora de inicio",
  path: ["endTime"],
});

type AutomationFormData = z.infer<typeof automationSchema>;

const DAYS = [
  { label: 'Lun', value: 0 },
  { label: 'Mar', value: 1 },
  { label: 'Mié', value: 2 },
  { label: 'Jue', value: 3 },
  { label: 'Vie', value: 4 },
  { label: 'Sáb', value: 5 },
  { label: 'Dom', value: 6 },
];

export const AutomationFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const { zoneId, automationIndex } = route.params;
  const isEditing = automationIndex !== undefined;

  // Mock initial times
  const defaultStart = new Date();
  defaultStart.setHours(8, 0, 0, 0);
  const defaultEnd = new Date();
  defaultEnd.setHours(8, 15, 0, 0);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<AutomationFormData>({
    resolver: zodResolver(automationSchema),
    defaultValues: {
      startTime: defaultStart,
      endTime: defaultEnd,
      weekday: 0,
    },
  });

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const selectedWeekday = watch('weekday');
  const startTime = watch('startTime');
  const endTime = watch('endTime');

  const onSubmit = (data: AutomationFormData) => {
    console.log(data);
    Alert.alert(
      "Éxito",
      "Automatización guardada",
      [{ text: "OK", onPress: () => navigation.goBack() }]
    );
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{isEditing ? 'Editar Automatización' : 'Nueva Automatización'}</Text>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.label}>Día de la Semana</Text>
          <View style={styles.daysContainer}>
            {DAYS.map((day) => (
              <TouchableOpacity
                key={day.value}
                style={[
                  styles.dayButton,
                  selectedWeekday === day.value && styles.dayButtonActive
                ]}
                onPress={() => setValue('weekday', day.value)}
              >
                <Text style={[
                  styles.dayText,
                  selectedWeekday === day.value && styles.dayTextActive
                ]}>
                  {day.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.label}>Horario</Text>
          
          <View style={styles.timeRow}>
            <View style={styles.timeBlock}>
              <Text style={styles.timeLabel}>Inicio</Text>
              <TouchableOpacity
                style={styles.timeDisplay}
                onPress={() => setShowStartPicker(true)}
              >
                <Text style={styles.timeValue}>{formatTime(startTime)}</Text>
              </TouchableOpacity>
              {showStartPicker && (
                <DateTimePicker
                  value={startTime}
                  mode="time"
                  display="default"
                  onChange={(event, selectedDate) => {
                    setShowStartPicker(Platform.OS === 'ios');
                    if (selectedDate) setValue('startTime', selectedDate);
                  }}
                />
              )}
            </View>

            <Text style={styles.arrow}>→</Text>

            <View style={styles.timeBlock}>
              <Text style={styles.timeLabel}>Fin</Text>
              <TouchableOpacity
                style={[styles.timeDisplay, errors.endTime && styles.timeError]}
                onPress={() => setShowEndPicker(true)}
              >
                <Text style={styles.timeValue}>{formatTime(endTime)}</Text>
              </TouchableOpacity>
              {showEndPicker && (
                <DateTimePicker
                  value={endTime}
                  mode="time"
                  display="default"
                  onChange={(event, selectedDate) => {
                    setShowEndPicker(Platform.OS === 'ios');
                    if (selectedDate) setValue('endTime', selectedDate);
                  }}
                />
              )}
            </View>
          </View>
          {errors.endTime && (
            <Text style={styles.errorText}>{errors.endTime.message}</Text>
          )}
        </View>

        <Button
          title="Guardar Automatización"
          onPress={handleSubmit(onSubmit)}
          style={styles.submitButton}
        />
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    marginBottom: theme.spacing.l,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  formSection: {
    marginBottom: theme.spacing.xl,
  },
  label: {
    ...theme.typography.h3,
    fontSize: 18,
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.s,
    justifyContent: 'center',
  },
  dayButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.white,
  },
  dayButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  dayText: {
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  dayTextActive: {
    color: theme.colors.white,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeBlock: {
    flex: 1,
    alignItems: 'center',
  },
  timeLabel: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.xs,
  },
  timeDisplay: {
    backgroundColor: theme.colors.white,
    paddingVertical: theme.spacing.m,
    paddingHorizontal: theme.spacing.l,
    borderRadius: theme.borderRadius.m,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minWidth: 100,
    alignItems: 'center',
  },
  timeError: {
    borderColor: theme.colors.error,
  },
  timeValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  arrow: {
    fontSize: 24,
    color: theme.colors.gray,
    marginHorizontal: theme.spacing.m,
    marginTop: 20, // Visual alignment
  },
  errorText: {
    ...theme.typography.caption,
    color: theme.colors.error,
    marginTop: theme.spacing.s,
    textAlign: 'center',
  },
  submitButton: {
    marginTop: theme.spacing.l,
  },
});

