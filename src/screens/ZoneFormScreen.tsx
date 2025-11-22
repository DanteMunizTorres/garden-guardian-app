import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ScreenContainer } from '../components/ScreenContainer';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { theme } from '../theme';
import { RootStackParamList } from '../types/navigation';

type ZoneFormScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ZoneForm'>;
type ZoneFormScreenRouteProp = RouteProp<RootStackParamList, 'ZoneForm'>;

interface Props {
  navigation: ZoneFormScreenNavigationProp;
  route: ZoneFormScreenRouteProp;
}

const zoneSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  plants: z.array(z.object({ name: z.string().min(1, 'Nombre de planta requerido') })).min(1, 'Agrega al menos una planta'),
  pin_sensor: z.string().transform(val => val === '' ? undefined : parseInt(val, 10)).pipe(z.number().optional()), // Handle as string for input, transform to number
  pin_output: z.string().min(1, 'Pin de salida requerido').transform(val => parseInt(val, 10)).pipe(z.number().positive()),
});

type ZoneFormData = z.infer<typeof zoneSchema>;

export const ZoneFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const { zoneId } = route.params;
  const isEditing = !!zoneId;

  const { control, handleSubmit, formState: { errors } } = useForm<ZoneFormData>({
    resolver: zodResolver(zoneSchema),
    defaultValues: {
      name: isEditing ? 'Jardín Frontal' : '',
      plants: isEditing ? [{ name: 'Rosas' }, { name: 'Lavanda' }] : [{ name: '' }],
      pin_sensor: isEditing ? '34' : '',
      pin_output: isEditing ? '23' : '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "plants",
  });

  const onSubmit = (data: ZoneFormData) => {
    console.log(data);
    Alert.alert(
      "Éxito",
      `Zona ${isEditing ? 'actualizada' : 'creada'} correctamente`,
      [{ text: "OK", onPress: () => navigation.goBack() }]
    );
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{isEditing ? 'Editar Zona' : 'Nueva Zona'}</Text>
        </View>

        <View style={styles.form}>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Nombre de la Zona"
                placeholder="Ej. Balcón, Jardín"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.name?.message}
              />
            )}
          />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Plantas</Text>
            {fields.map((field, index) => (
              <View key={field.id} style={styles.plantRow}>
                <Controller
                  control={control}
                  name={`plants.${index}.name`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      containerStyle={{ flex: 1, marginBottom: 0 }}
                      placeholder={`Planta ${index + 1}`}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      error={errors.plants?.[index]?.name?.message}
                    />
                  )}
                />
                {fields.length > 1 && (
                  <Button
                    title="X"
                    variant="danger"
                    onPress={() => remove(index)}
                    style={styles.removeButton}
                    textStyle={{ fontSize: 14 }}
                  />
                )}
              </View>
            ))}
            {errors.plants?.message && (
               <Text style={styles.errorText}>{errors.plants.message}</Text>
            )}
            <Button
              title="+ Agregar Planta"
              variant="outline"
              onPress={() => append({ name: '' })}
              style={styles.addButton}
            />
          </View>

          <Controller
            control={control}
            name="pin_output"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Pin de Salida (Relé/Bomba)"
                placeholder="GPIO Pin (Ej. 23)"
                keyboardType="numeric"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value ? String(value) : ''}
                error={errors.pin_output?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="pin_sensor"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Pin del Sensor (Humedad)"
                placeholder="GPIO Pin (Ej. 34) - Opcional"
                keyboardType="numeric"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value ? String(value) : ''}
                error={errors.pin_sensor?.message}
              />
            )}
          />

          <View style={styles.footer}>
            <Button
              title={isEditing ? "Guardar Cambios" : "Crear Zona"}
              onPress={handleSubmit(onSubmit)}
            />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    marginBottom: theme.spacing.l,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  form: {
    gap: theme.spacing.s,
  },
  section: {
    marginBottom: theme.spacing.m,
  },
  sectionLabel: {
    ...theme.typography.body,
    fontWeight: '600',
    marginBottom: theme.spacing.s,
    color: theme.colors.text,
  },
  plantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.s,
    gap: theme.spacing.s,
  },
  removeButton: {
    width: 48,
    height: 48,
    paddingHorizontal: 0,
  },
  addButton: {
    marginTop: theme.spacing.xs,
  },
  footer: {
    marginTop: theme.spacing.l,
  },
  errorText: {
    ...theme.typography.caption,
    color: theme.colors.error,
    marginBottom: theme.spacing.s,
  },
});

