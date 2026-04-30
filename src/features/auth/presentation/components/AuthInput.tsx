import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { AppColors } from '../../../../app/theme/colors';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
}

export default function AuthInput({
  label,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
}: Props) {
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />

        {secureTextEntry && (
          <TouchableOpacity onPress={() => setHidden(!hidden)}>
            <Text style={styles.actionText}>
              {hidden ? 'Ocultar' : 'Mostrar'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
  },
  label: {
    fontSize: 16,
    color: AppColors.textPrimary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: AppColors.line,
  },
  input: {
    flex: 1,
    height: 42,
    fontSize: 16,
    color: AppColors.textPrimary,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  actionText: {
    color: AppColors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    paddingLeft: 12,
  },
});