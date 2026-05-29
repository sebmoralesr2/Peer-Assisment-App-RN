import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import ExpandableGroupCard from '../../src/features/home/presentation/components/ExpandableGroupCard';
import PublishedResultCard from '../../src/features/home/presentation/components/PublishedResultCard';
import StudentEvaluationCard from '../../src/features/home/presentation/components/StudentEvaluationCard';
import TeacherEvaluationCard from '../../src/features/home/presentation/components/TeacherEvaluationCard';

describe('widgets de home', () => {
  it('renderiza la tarjeta de evaluacion del estudiante y ejecuta onPress', async () => {
    const onPress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <StudentEvaluationCard
          title="Evaluacion de pares"
          subtitle="Programacion Movil"
          onPress={onPress}
        />,
      );
    });

    expect(renderer!.root.findByProps({ children: 'Evaluacion de pares' })).toBeTruthy();
    expect(renderer!.root.findByProps({ children: 'Programacion Movil' })).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      renderer!.root.findByType(TouchableOpacity).props.onPress();
    });

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('muestra el estado activo e inactivo de la tarjeta docente', async () => {
    let activeRenderer: ReactTestRenderer.ReactTestRenderer;
    let inactiveRenderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <TeacherEvaluationCard
          title="Sprint 1"
          subtitle="Curso 101"
          isActive
          onPress={jest.fn()}
        />,
      );
      inactiveRenderer = ReactTestRenderer.create(
        <TeacherEvaluationCard
          title="Sprint 2"
          subtitle="Curso 102"
          isActive={false}
          onPress={jest.fn()}
        />,
      );
    });

    expect(activeRenderer!.root.findByProps({ children: 'Activa' })).toBeTruthy();
    expect(inactiveRenderer!.root.findByProps({ children: 'Inactiva' })).toBeTruthy();
  });

  it('expande grupos y lista companeros', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ExpandableGroupCard
          title="Grupo A"
          subtitle="Codigo: G1"
          peers={[
            {
              StudentName: 'Laura Gomez',
              StudentEmail: 'laura@example.com',
            },
          ]}
        />,
      );
    });

    expect(renderer!.root.findAllByProps({ children: 'Laura Gomez' })).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer!.root.findByType(TouchableOpacity).props.onPress();
    });

    expect(renderer!.root.findByProps({ children: 'Laura Gomez' })).toBeTruthy();
    expect(renderer!.root.findByProps({ children: 'laura@example.com' })).toBeTruthy();
  });

  it('renderiza una calificacion publicada con promedio formateado', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <PublishedResultCard
          title="Evaluacion Final"
          subtitle="Curso 202"
          average={4.456}
          isFinal
          message="Resultado publicado por el profesor"
        />,
      );
    });

    const texts = renderer!.root.findAllByType(Text).map((node) => node.props.children);

    expect(texts).toEqual(
      expect.arrayContaining([
        'Evaluacion Final',
        'Curso 202',
        'Final',
        '4.46',
        'Resultado publicado por el profesor',
      ]),
    );
  });
});
