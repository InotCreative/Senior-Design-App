import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePets } from '../context/PetContext';
import { api, FeedingSchedule } from '../services/api';

interface ScheduleScreenProps {
  navigation: any;
}

export default function ScheduleScreen({ navigation }: ScheduleScreenProps) {
  const { colors } = useTheme();
  const { activePet } = usePets();
  const [schedules, setSchedules] = useState<FeedingSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTime, setSelectedTime] = useState('08:00');
  const [selectedPortion, setSelectedPortion] = useState(50);

  useEffect(() => {
    loadSchedules();
  }, [activePet]);

  const loadSchedules = async () => {
    if (!activePet) return;
    
    try {
      setLoading(true);
      // Try to fetch from API
      const data = await api.getSchedules(activePet.id);
      setSchedules(data);
    } catch (error) {
      console.log('API not available, using mock data');
      // Mock data for development
      setSchedules([
        {
          id: '1',
          petId: activePet.id,
          time: '08:00',
          portion: 50,
          enabled: true,
        },
        {
          id: '2',
          petId: activePet.id,
          time: '18:00',
          portion: 50,
          enabled: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSchedule = async (scheduleId: string, enabled: boolean) => {
    try {
      await api.updateSchedule(scheduleId, { enabled });
      setSchedules(schedules.map(s => 
        s.id === scheduleId ? { ...s, enabled } : s
      ));
    } catch (error) {
      // Update locally if API fails
      setSchedules(schedules.map(s => 
        s.id === scheduleId ? { ...s, enabled } : s
      ));
    }
  };

  const handleAddSchedule = async () => {
    if (!activePet) return;

    try {
      const newSchedule = await api.createSchedule({
        petId: activePet.id,
        time: selectedTime,
        portion: selectedPortion,
        enabled: true,
      });
      setSchedules([...schedules, newSchedule]);
      setShowAddModal(false);
    } catch (error) {
      // Add locally if API fails
      const newSchedule: FeedingSchedule = {
        id: Date.now().toString(),
        petId: activePet.id,
        time: selectedTime,
        portion: selectedPortion,
        enabled: true,
      };
      setSchedules([...schedules, newSchedule]);
      setShowAddModal(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    Alert.alert(
      'Delete Schedule',
      'Are you sure you want to delete this feeding schedule?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteSchedule(scheduleId);
              setSchedules(schedules.filter(s => s.id !== scheduleId));
            } catch (error) {
              setSchedules(schedules.filter(s => s.id !== scheduleId));
            }
          },
        },
      ]
    );
  };

  const timeOptions = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00',
  ];

  const portionOptions = [25, 50, 75, 100];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Feeding Schedule
        </Text>
        <TouchableOpacity onPress={() => setShowAddModal(true)}>
          <MaterialIcons name="add" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Pet Info */}
      {activePet && (
        <View style={[styles.petInfo, { backgroundColor: colors.card }]}>
          <MaterialIcons name="pets" size={24} color={colors.primary} />
          <Text style={[styles.petName, { color: colors.text }]}>
            {activePet.name}'s Schedule
          </Text>
        </View>
      )}

      {/* Schedules List */}
      <ScrollView style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading schedules...
            </Text>
          </View>
        ) : schedules.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="schedule" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No schedules yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
              Tap + to add a feeding schedule
            </Text>
          </View>
        ) : (
          schedules.map((schedule) => (
            <View
              key={schedule.id}
              style={[styles.scheduleCard, { backgroundColor: colors.card }]}>
              <View style={styles.scheduleLeft}>
                <View style={[styles.timeContainer, { backgroundColor: colors.background }]}>
                  <MaterialIcons name="access-time" size={24} color={colors.primary} />
                  <Text style={[styles.timeText, { color: colors.text }]}>
                    {schedule.time}
                  </Text>
                </View>
                <View style={styles.scheduleDetails}>
                  <Text style={[styles.portionText, { color: colors.textSecondary }]}>
                    Portion: {schedule.portion}g
                  </Text>
                  <Text style={[styles.statusText, { color: schedule.enabled ? '#81C784' : colors.textSecondary }]}>
                    {schedule.enabled ? 'Active' : 'Disabled'}
                  </Text>
                </View>
              </View>
              <View style={styles.scheduleRight}>
                <Switch
                  value={schedule.enabled}
                  onValueChange={(value) => handleToggleSchedule(schedule.id, value)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
                <TouchableOpacity
                  onPress={() => handleDeleteSchedule(schedule.id)}
                  style={styles.deleteButton}>
                  <MaterialIcons name="delete" size={24} color="#FF5252" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add Schedule Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Add Feeding Schedule
            </Text>

            {/* Time Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.text }]}>
                Feeding Time
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.optionsScroll}>
                {timeOptions.map((time) => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.optionButton,
                      { borderColor: colors.border },
                      selectedTime === time && { backgroundColor: colors.primary, borderColor: colors.primary }
                    ]}
                    onPress={() => setSelectedTime(time)}>
                    <Text style={[
                      styles.optionText,
                      { color: colors.text },
                      selectedTime === time && { color: '#FFFFFF' }
                    ]}>
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Portion Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.text }]}>
                Portion Size
              </Text>
              <View style={styles.portionOptions}>
                {portionOptions.map((portion) => (
                  <TouchableOpacity
                    key={portion}
                    style={[
                      styles.portionButton,
                      { borderColor: colors.border },
                      selectedPortion === portion && { backgroundColor: colors.primary, borderColor: colors.primary }
                    ]}
                    onPress={() => setSelectedPortion(portion)}>
                    <Text style={[
                      styles.portionButtonText,
                      { color: colors.text },
                      selectedPortion === portion && { color: '#FFFFFF' }
                    ]}>
                      {portion}g
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { borderColor: colors.border }]}
                onPress={() => setShowAddModal(false)}>
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.addButton, { backgroundColor: colors.primary }]}
                onPress={handleAddSchedule}>
                <Text style={styles.addButtonText}>Add Schedule</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  petInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  petName: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  scheduleCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  scheduleLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  timeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  scheduleDetails: {
    gap: 4,
  },
  portionText: {
    fontSize: 14,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scheduleRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    borderRadius: 24,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  optionsScroll: {
    flexDirection: 'row',
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  portionOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  portionButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  portionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#5C6BC0',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
