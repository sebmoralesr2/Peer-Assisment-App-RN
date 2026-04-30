import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function PublishedResultCard({
  title,
  subtitle,
  average,
  isFinal,
  message,
}: {
  title: string;
  subtitle: string;
  average: number;
  isFinal: boolean;
  message: string;
}) {
  const statusColor = isFinal ? '#517A46' : '#C96A4A';

  const averageColor =
    average >= 4.5 ? '#517A46' : average >= 3.5 ? '#8B9E3C' : '#C96A4A';

  return (
    <View style={styles.container}>
      <Icon
        name="chart-box-outline"
        size={34}
        color="#517A46"
        style={styles.icon}
      />

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      <View style={[styles.badge, { backgroundColor: statusColor }]}>
        <Text style={styles.badgeText}>
          {isFinal ? 'Final' : 'Provisional'}
        </Text>
      </View>

      <View style={[styles.averageBox, { backgroundColor: averageColor }]}>
        <Text style={styles.averageText}>{average.toFixed(2)}</Text>
      </View>

      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 240,
    paddingHorizontal: 14,
    paddingVertical: 18,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginRight: 16,
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  icon: {
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: {
    color: '#517A46',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    color: '#00000088',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 10,
  },
  badge: {
    alignSelf: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 14,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  averageBox: {
    alignSelf: 'center',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 14,
  },
  averageText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    fontSize: 12,
    color: '#00000088',
    fontWeight: '500',
    textAlign: 'center',
  },
});