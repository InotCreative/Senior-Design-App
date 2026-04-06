import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePets } from '../context/PetContext';
import { api, AnalyticsData, FeedingHistory } from '../services/api';

const { width } = Dimensions.get('window');

interface AnalyticsScreenProps {
  navigation: any;
}

export default function AnalyticsScreen({ navigation }: AnalyticsScreenProps) {
  const { colors } = useTheme();
  const { activePet } = usePets();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [history, setHistory] = useState<FeedingHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<7 | 30>(7);

  useEffect(() => {
    loadAnalytics();
  }, [activePet, selectedPeriod]);

  const loadAnalytics = async () => {
    if (!activePet) return;

    try {
      setLoading(true);
      const [analyticsData, historyData] = await Promise.all([
        api.getAnalytics(activePet.id, selectedPeriod),
        api.getFeedingHistory(activePet.id, selectedPeriod),
      ]);
      setAnalytics(analyticsData);
      setHistory(historyData);
    } catch (error) {
      console.log('API not available, using mock data');
      // Mock data for development
      setAnalytics({
        dailyFeedings: generateMockDailyData(selectedPeriod),
        weeklyAverage: 2.3,
        totalFeedings: selectedPeriod === 7 ? 16 : 68,
        averagePortion: 52,
      });
      setHistory(generateMockHistory(selectedPeriod));
    } finally {
      setLoading(false);
    }
  };

  const generateMockDailyData = (days: number) => {
    const data = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toISOString().split('T')[0],
        count: Math.floor(Math.random() * 3) + 1,
        totalPortion: Math.floor(Math.random() * 100) + 50,
      });
    }
    return data;
  };

  const generateMockHistory = (days: number): FeedingHistory[] => {
    const history: FeedingHistory[] = [];
    const today = new Date();
    for (let i = 0; i < days * 2; i++) {
      const date = new Date(today);
      date.setHours(date.getHours() - i * 12);
      history.push({
        id: i.toString(),
        petId: activePet?.id || '1',
        timestamp: date.toISOString(),
        portion: [25, 50, 75, 100][Math.floor(Math.random() * 4)],
        success: Math.random() > 0.1,
      });
    }
    return history;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const maxFeedings = analytics?.dailyFeedings.reduce((max, day) => Math.max(max, day.count), 0) || 1;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Analytics
        </Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Pet Info */}
      {activePet && (
        <View style={[styles.petInfo, { backgroundColor: colors.card }]}>
          <MaterialIcons name="pets" size={24} color={colors.primary} />
          <Text style={[styles.petName, { color: colors.text }]}>
            {activePet.name}'s Feeding Data
          </Text>
        </View>
      )}

      <ScrollView style={styles.content}>
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              { borderColor: colors.border },
              selectedPeriod === 7 && { backgroundColor: colors.primary, borderColor: colors.primary }
            ]}
            onPress={() => setSelectedPeriod(7)}>
            <Text style={[
              styles.periodText,
              { color: colors.text },
              selectedPeriod === 7 && { color: '#FFFFFF' }
            ]}>
              7 Days
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.periodButton,
              { borderColor: colors.border },
              selectedPeriod === 30 && { backgroundColor: colors.primary, borderColor: colors.primary }
            ]}
            onPress={() => setSelectedPeriod(30)}>
            <Text style={[
              styles.periodText,
              { color: colors.text },
              selectedPeriod === 30 && { color: '#FFFFFF' }
            ]}>
              30 Days
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        {analytics && (
          <View style={styles.summaryGrid}>
            <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
              <MaterialIcons name="restaurant" size={32} color="#FFB74D" />
              <Text style={[styles.summaryValue, { color: colors.text }]}>
                {analytics.totalFeedings}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Total Feedings
              </Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
              <MaterialIcons name="trending-up" size={32} color="#81C784" />
              <Text style={[styles.summaryValue, { color: colors.text }]}>
                {analytics.weeklyAverage.toFixed(1)}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Daily Average
              </Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
              <MaterialIcons name="scale" size={32} color="#64B5F6" />
              <Text style={[styles.summaryValue, { color: colors.text }]}>
                {analytics.averagePortion}g
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Avg Portion
              </Text>
            </View>
          </View>
        )}

        {/* Chart */}
        {analytics && (
          <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>
              Daily Feedings
            </Text>
            <View style={styles.chart}>
              {analytics.dailyFeedings.map((day, index) => (
                <View key={index} style={styles.chartBar}>
                  <View style={styles.barContainer}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${(day.count / maxFeedings) * 100}%`,
                          backgroundColor: colors.primary,
                        }
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, { color: colors.textSecondary }]}>
                    {formatDate(day.date).split(' ')[1]}
                  </Text>
                  <Text style={[styles.barValue, { color: colors.text }]}>
                    {day.count}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recent History */}
        <View style={[styles.historyCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.historyTitle, { color: colors.text }]}>
            Recent Feedings
          </Text>
          {history.slice(0, 10).map((item) => (
            <View key={item.id} style={[styles.historyItem, { borderBottomColor: colors.border }]}>
              <View style={styles.historyLeft}>
                <MaterialIcons
                  name={item.success ? 'check-circle' : 'error'}
                  size={24}
                  color={item.success ? '#81C784' : '#FF5252'}
                />
                <View style={styles.historyInfo}>
                  <Text style={[styles.historyTime, { color: colors.text }]}>
                    {formatTime(item.timestamp)}
                  </Text>
                  <Text style={[styles.historyDate, { color: colors.textSecondary }]}>
                    {formatDate(item.timestamp)}
                  </Text>
                </View>
              </View>
              <View style={styles.historyRight}>
                <Text style={[styles.historyPortion, { color: colors.text }]}>
                  {item.portion}g
                </Text>
                <Text style={[
                  styles.historyStatus,
                  { color: item.success ? '#81C784' : '#FF5252' }
                ]}>
                  {item.success ? 'Success' : 'Failed'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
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
  periodSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  chartCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  chart: {
    flexDirection: 'row',
    height: 150,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  barContainer: {
    width: '80%',
    height: 120,
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
  },
  barValue: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyInfo: {
    gap: 2,
  },
  historyTime: {
    fontSize: 14,
    fontWeight: '600',
  },
  historyDate: {
    fontSize: 12,
  },
  historyRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  historyPortion: {
    fontSize: 14,
    fontWeight: '600',
  },
  historyStatus: {
    fontSize: 12,
  },
});
