import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface Props {
  title: string;
  subtitle: string;
  isActive: boolean;
  onPress: () => void;
}

export default function TeacherEvaluationCard({
  title,
  subtitle,
  isActive,
  onPress,
}: Props) {
  const statusColor = isActive ? '#517A46' : '#C96A4A';
  const statusText = isActive ? 'Activa' : 'Inactiva';

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
      <View style={styles.container}>
        <Icon
          name="assignment-turned-in"
          size={28}
          color="#517A46"
          style={styles.icon}
        />

        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        <View style={[styles.badge, { backgroundColor: statusColor }]}>
          <Text style={styles.badgeText}>{statusText}</Text>
        </View>

        <Text style={styles.subtitle} numberOfLines={3}>
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 260,
    padding: 16,
    backgroundColor: '#DCEFD3',
    borderRadius: 18,
    marginRight: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  icon: {
    marginBottom: 14,
  },
  title: {
    color: '#517A46',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 19,
    marginBottom: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  subtitle: {
    color: '#5E738B',
    fontSize: 14,
    fontWeight: '500',
  },
});