import React from 'react';
import { Text, TextInput, TouchableOpacity } from 'react-native';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import AuthInput from '../../src/features/auth/presentation/components/AuthInput';

function textContent(node: ReactTestInstance): string {
  return node.findAllByType(Text).map((text) => text.props.children).join('');
}

describe('AuthInput', () => {
  it('renderiza la etiqueta y reporta cambios de texto', async () => {
    const onChangeText = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AuthInput label="Correo" value="" onChangeText={onChangeText} />,
      );
    });

    const root = renderer!.root;
    expect(root.findByProps({ children: 'Correo' })).toBeTruthy();

    root.findByType(TextInput).props.onChangeText('ana@example.com');
    expect(onChangeText).toHaveBeenCalledWith('ana@example.com');
  });

  it('permite alternar visibilidad cuando es campo de contrasena', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AuthInput
          label="Contrasena"
          value="secret"
          onChangeText={jest.fn()}
          secureTextEntry
        />,
      );
    });

    const root = renderer!.root;
    expect(root.findByType(TextInput).props.secureTextEntry).toBe(true);

    const visibilityButton = root
      .findAllByType(TouchableOpacity)
      .find((button) => textContent(button).includes('Ocultar'));

    expect(visibilityButton).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      visibilityButton!.props.onPress();
    });

    expect(root.findByType(TextInput).props.secureTextEntry).toBe(false);
    expect(root.findByProps({ children: 'Mostrar' })).toBeTruthy();
  });
});
