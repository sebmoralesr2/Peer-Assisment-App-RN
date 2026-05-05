import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type Props = {
  title: string;
  subtitle: string;
  onPress?: () => void;
};

export default function StudentEvaluationCard({
  title,
  subtitle,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.container}
    >
      <Icon
        name="clipboard-check-outline"
        size={28}
        color="#517A46"
        style={styles.icon}
      />

      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>

      <Text style={styles.subtitle} numberOfLines={2}>
        {subtitle}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 250,
    padding: 16,
    backgroundColor: '#DCEFD3',
    borderRadius: 18,
    marginRight: 16,
    shadowColor: '#000000',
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
    marginBottom: 8,
  },
  subtitle: {
    color: '#5E738B',
    fontSize: 14,
    fontWeight: '500',
  },
});