import React from 'react';

import {

  TouchableOpacity,

  Text,

  StyleSheet,

  ActivityIndicator,

} from 'react-native';

import { AppColors } from '../../app/theme/colors';

interface Props {

  title: string;

  onPress: () => void;

  loading?: boolean;

  disabled?: boolean;

}

export default function PrimaryButton({

  title,

  onPress,

  loading = false,

  disabled = false,

}: Props) {

  return (

    <TouchableOpacity

      style={[styles.button, disabled && styles.disabled]}

      activeOpacity={0.9}

      onPress={onPress}

      disabled={disabled || loading}

    >

      {loading ? (

        <ActivityIndicator color={AppColors.greenDark} />

      ) : (

        <Text style={styles.text}>{title}</Text>

      )}

    </TouchableOpacity>

  );

}

const styles = StyleSheet.create({

  button: {

    width: '100%',

    height: 56,

    backgroundColor: AppColors.greenSoft,

    borderRadius: 8,

    justifyContent: 'center',

    alignItems: 'center',

  },

  disabled: {

    opacity: 0.7,

  },

  text: {

    color: AppColors.greenDark,

    fontSize: 18,

    fontWeight: '600',

  },

});