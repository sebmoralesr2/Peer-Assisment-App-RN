import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import PrimaryButton from '../../src/shared/components/PrimaryButton';
import SectionTag from '../../src/features/home/presentation/components/SectionTag';

describe('widgets compartidos', () => {
  it('renderiza SectionTag con el texto recibido', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<SectionTag text="Evaluaciones activas" />);
    });

    expect(
      renderer!.root.findByProps({ children: 'Evaluaciones activas' }),
    ).toBeTruthy();
  });

  it('ejecuta la accion de PrimaryButton cuando esta habilitado', async () => {
    const onPress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <PrimaryButton title="Guardar" onPress={onPress} />,
      );
    });

    const button = renderer!.root.findByType(TouchableOpacity);
    expect(renderer!.root.findByType(Text).props.children).toBe('Guardar');

    await ReactTestRenderer.act(async () => {
      button.props.onPress();
    });

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('bloquea PrimaryButton y muestra indicador durante carga', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <PrimaryButton title="Guardar" onPress={jest.fn()} loading />,
      );
    });

    expect(renderer!.root.findByType(TouchableOpacity).props.disabled).toBe(true);
    expect(renderer!.root.findByType(ActivityIndicator)).toBeTruthy();
  });
});
