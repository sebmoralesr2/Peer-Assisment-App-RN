import React, { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { AssessmentsRemoteDataSource } from '../../data/datasources/AssessmentsRemoteDataSource';
import { AssessmentsRepositoryImpl } from '../../data/repositories/AssessmentsRepositoryImpl';
import { SubmitAssessmentResponsesUseCase } from '../../domain/usecases/SubmitAssessmentResponsesUseCase';
import { HasStudentSubmittedAssessmentUseCase } from '../../domain/usecases/HasStudentSubmittedAssessmentUseCase';

type Props = NativeStackScreenProps<RootStackParamList, 'StudentAssessment'>;

type CriteriaKey = 'cm' | 'p' | 'c' | 'a';

type RubricOption = {
  value: number;
  label: string;
  description: string;
};

const criteriaOrder: CriteriaKey[] = ['cm', 'p', 'c', 'a'];

const rubrics: Record<CriteriaKey, RubricOption[]> = {
  p: [
    { value: 2, label: 'Needs Improvement', description: 'Llegó tarde a todas las sesiones o se ausentó constantemente.' },
    { value: 3, label: 'Adequate', description: 'Llegó tarde con frecuencia y se ausentó varias veces.' },
    { value: 4, label: 'Good', description: 'En la mayoría de sesiones llegó puntualmente.' },
    { value: 5, label: 'Excellent', description: 'Acudió puntualmente a todas las sesiones.' },
  ],
  c: [
    { value: 2, label: 'Needs Improvement', description: 'No aportó al trabajo del equipo.' },
    { value: 3, label: 'Adequate', description: 'Participó en algunas ocasiones.' },
    { value: 4, label: 'Good', description: 'Hizo varios aportes al equipo.' },
    { value: 5, label: 'Excellent', description: 'Sus aportes enriquecieron el trabajo del equipo.' },
  ],
  cm: [
    { value: 2, label: 'Needs Improvement', description: 'Mostró poco compromiso con las tareas asignadas.' },
    { value: 3, label: 'Adequate', description: 'Su compromiso disminuyó en algunos momentos.' },
    { value: 4, label: 'Good', description: 'Asumió tareas con responsabilidad la mayor parte del tiempo.' },
    { value: 5, label: 'Excellent', description: 'Mostró compromiso serio en todo momento.' },
  ],
  a: [
    { value: 2, label: 'Needs Improvement', description: 'Mantuvo una actitud negativa hacia las actividades.' },
    { value: 3, label: 'Adequate', description: 'Tuvo actitud positiva en algunas oportunidades.' },
    { value: 4, label: 'Good', description: 'Mantuvo apertura y actitud positiva la mayor parte del tiempo.' },
    { value: 5, label: 'Excellent', description: 'Demostró actitud positiva y deseos de trabajar con calidad.' },
  ],
};

export default function StudentAssessmentScreen({ route, navigation }: Props) {
  const { assessmentId, assessmentName, courseCode, groupCode, peers } =
    route.params;

  const user = useAuthStore((state) => state.user);

  const [responses, setResponses] = useState<Record<string, Record<CriteriaKey, number>>>({});
  const [selectedPeerIndex, setSelectedPeerIndex] = useState<number | null>(null);
  const [checking, setChecking] = useState(true);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const repository = useMemo(() => {
    const datasource = new AssessmentsRemoteDataSource();
    return new AssessmentsRepositoryImpl(datasource);
  }, []);

  const submitUseCase = useMemo(
    () => new SubmitAssessmentResponsesUseCase(repository),
    [repository],
  );

  const hasSubmittedUseCase = useMemo(
    () => new HasStudentSubmittedAssessmentUseCase(repository),
    [repository],
  );

  useEffect(() => {
    const checkSubmitted = async () => {
      try {
        if (!user?.token || !user?.email) return;

        const result = await hasSubmittedUseCase.execute(
          user.token,
          assessmentId,
          user.email,
        );

        setAlreadySubmitted(result);
      } catch (error) {
        console.log('Error checking submission:', error);
      } finally {
        setChecking(false);
      }
    };

    checkSubmitted();
  }, [user?.token, user?.email, assessmentId, hasSubmittedUseCase]);

  const getCriteriaLabel = (key: CriteriaKey) => {
    switch (key) {
      case 'cm':
        return 'Compromiso';
      case 'p':
        return 'Puntualidad';
      case 'c':
        return 'Calidad de Trabajo';
      case 'a':
        return 'Convivencia';
      default:
        return key;
    }
  };

  const getScoreColor = (value: number) => {
    switch (value) {
      case 2:
        return '#FF4D00';
      case 3:
        return '#E0B000';
      case 4:
        return '#58A5F0';
      case 5:
        return '#5A854A';
      default:
        return '#999999';
    }
  };

  const setScore = (email: string, criteria: CriteriaKey, value: number) => {
    setResponses((prev) => ({
      ...prev,
      [email]: {
        ...(prev[email] ?? {}),
        [criteria]: value,
      },
    }));
  };

  const isPeerCompleted = (email: string) => {
    const scores = responses[email];
    if (!scores) return false;

    return criteriaOrder.every((key) => scores[key]);
  };

  const completedCount = peers.filter((peer) =>
    isPeerCompleted(peer.StudentEmail?.toString() ?? ''),
  ).length;

  const allCompleted = completedCount === peers.length;

  const handleSubmit = async () => {
    try {
      if (!user?.token || !user?.email) {
        Alert.alert('Error', 'Usuario no autenticado');
        return;
      }

      if (alreadySubmitted) {
        Alert.alert('Aviso', 'Ya enviaste esta evaluación');
        return;
      }

      if (!allCompleted) {
        Alert.alert('Error', 'Debes evaluar todos los compañeros');
        return;
      }

      const records = peers.map((peer) => {
        const evaluatedEmail = peer.StudentEmail?.toString() ?? '';
        const evaluatedName = peer.StudentName?.toString() ?? '';
        const scores = responses[evaluatedEmail];

        return {
          AssessmentId: assessmentId,
          EvaluatorEmail: user.email,
          EvaluatorName: user.name ?? '',
          EvaluatedEmail: evaluatedEmail,
          EvaluatedName: evaluatedName,
          GroupCode: groupCode,
          CourseCode: Number.isNaN(Number(courseCode))
            ? courseCode
            : Number(courseCode),
          p_score: scores.p,
          c_score: scores.c,
          cm_score: scores.cm,
          a_score: scores.a,
          CreatedAt: new Date().toISOString(),
        };
      });

      setSending(true);

      await submitUseCase.execute(user.token, records);

      setAlreadySubmitted(true);

      Alert.alert('Éxito', 'Evaluación enviada correctamente', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.message ?? 'Error enviando evaluación');
    } finally {
      setSending(false);
    }
  };

  const selectedPeer =
    selectedPeerIndex !== null ? peers[selectedPeerIndex] : null;

  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#517A46" size="large" />
      </View>
    );
  }

  if (alreadySubmitted) {
    return (
      <View style={styles.screen}>
        <Header title={assessmentName} onBack={() => navigation.goBack()} />

        <View style={styles.center}>
          <Icon name="check-circle" size={52} color="#517A46" />
          <Text style={styles.submittedText}>
            Ya respondiste esta evaluación.
          </Text>
        </View>
      </View>
    );
  }

  if (selectedPeer) {
    const email = selectedPeer.StudentEmail?.toString() ?? '';
    const name = selectedPeer.StudentName?.toString() ?? 'Sin nombre';
    const currentResponses = responses[email] ?? {};
    const isLast = selectedPeerIndex === peers.length - 1;
    const currentCompleted = isPeerCompleted(email);

    return (
      <View style={styles.screen}>
        <Header title={assessmentName} onBack={() => setSelectedPeerIndex(null)} />

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.detailCard}>

            <Text style={styles.peerTitle}>{name}</Text>
            <Text style={styles.peerSubtitle}>
              Estudiante {(selectedPeerIndex ?? 0) + 1} de {peers.length}
            </Text>

            <View style={styles.criteriaIntro}>
              <Text style={styles.criteriaIntroText}>
                Compromiso • Puntualidad
              </Text>
              <Text style={styles.criteriaIntroText}>
                Calidad de Trabajo • Convivencia
              </Text>
            </View>

            {criteriaOrder.map((criteriaKey) => {
              const selectedValue = currentResponses[criteriaKey];
              const selectedOption = rubrics[criteriaKey].find(
                (option) => option.value === selectedValue,
              );

              return (
                <View key={criteriaKey} style={styles.criteriaCard}>
                  <Text style={styles.criteriaTitle}>
                    {getCriteriaLabel(criteriaKey)}
                  </Text>

                  <View style={styles.scoreRow}>
                    {rubrics[criteriaKey].map((option) => {
                      const selected = selectedValue === option.value;

                      return (
                        <TouchableOpacity
                          key={option.value}
                          activeOpacity={0.85}
                          style={[
                            styles.scoreButton,
                            { backgroundColor: getScoreColor(option.value) },
                            selected && styles.scoreButtonSelected,
                          ]}
                          onPress={() =>
                            setScore(email, criteriaKey, option.value)
                          }
                        >
                          <Text style={styles.scoreText}>{option.value}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {selectedOption && (
                    <Text style={styles.descriptionText}>
                      {selectedOption.description}
                    </Text>
                  )}
                </View>
              );
            })}

            <TouchableOpacity
              activeOpacity={0.9}
              disabled={!currentCompleted}
              style={[
                styles.saveButton,
                !currentCompleted && styles.disabledButton,
              ]}
              onPress={() => {
                if (!isLast) {
                  setSelectedPeerIndex((selectedPeerIndex ?? 0) + 1);
                } else {
                  setSelectedPeerIndex(null);
                }
              }}
            >
              <Text style={styles.saveButtonText}>
                {isLast ? 'GUARDAR RESPUESTA' : 'SIGUIENTE ESTUDIANTE'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header title={assessmentName} onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.mainCard}>

          <Text style={styles.sectionTitle}>Evaluación activa</Text>
          <Text style={styles.progressText}>
            Evaluados: {completedCount} / {peers.length}
          </Text>

          <View style={{ height: 18 }} />

          {peers.map((peer, index) => {
            const email = peer.StudentEmail?.toString() ?? '';
            const name = peer.StudentName?.toString() ?? 'Sin nombre';
            const completed = isPeerCompleted(email);

            return (
              <TouchableOpacity
                key={`${email}-${index}`}
                activeOpacity={0.9}
                style={styles.peerCard}
                onPress={() => setSelectedPeerIndex(index)}
              >
                <View style={styles.peerInfo}>
                  <Text style={styles.peerName}>{name}</Text>
                  <Text style={styles.peerItems}>4 ítems</Text>
                </View>

                <Icon
                  name={completed ? 'check-circle' : 'chevron-right'}
                  size={26}
                  color={completed ? '#517A46' : '#5E738B'}
                />
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            activeOpacity={0.9}
            disabled={!allCompleted || sending}
            style={[
              styles.submitButton,
              (!allCompleted || sending) && styles.disabledButton,
            ]}
            onPress={handleSubmit}
          >
            {sending ? (
              <ActivityIndicator color="#517A46" />
            ) : (
              <Text style={styles.submitButtonText}>ENVIAR EVALUACIÓN</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} activeOpacity={0.8}>
        <Icon name="chevron-left" size={38} color="#FFFFFF" />
      </TouchableOpacity>

      <Text style={styles.headerTitle} numberOfLines={2}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F4F4',
  },
  center: {
    flex: 1,
    backgroundColor: '#F4F4F4',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    backgroundColor: '#517A46',
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginTop: 8,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  mainCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D8E1EA',
    padding: 22,
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D8E1EA',
    padding: 22,
  },
  
  sectionTitle: {
    color: '#517A46',
    fontSize: 18,
    fontWeight: '700',
  },
  progressText: {
    color: '#5E738B',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8,
  },
  peerCard: {
    width: '100%',
    backgroundColor: '#C7E6BE',
    borderRadius: 8,
    paddingHorizontal: 22,
    paddingVertical: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  peerInfo: {
    flex: 1,
  },
  peerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#517A46',
  },
  peerItems: {
    fontSize: 15,
    color: '#5E738B',
    fontWeight: '500',
    marginTop: 6,
  },
  submitButton: {
    marginTop: 10,
    backgroundColor: '#B9DDAF',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#517A46',
    fontWeight: '800',
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.55,
  },
  peerTitle: {
    color: '#517A46',
    fontSize: 18,
    fontWeight: '700',
  },
  peerSubtitle: {
    color: '#5E738B',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
  },
  criteriaIntro: {
    marginTop: 14,
    marginBottom: 18,
  },
  criteriaIntroText: {
    color: '#5E738B',
    fontSize: 15,
    fontWeight: '500',
    marginTop: 4,
  },
  criteriaCard: {
    marginBottom: 18,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#B9DDAF',
  },
  criteriaTitle: {
    color: '#517A46',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scoreButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreButtonSelected: {
    borderWidth: 3,
    borderColor: '#517A46',
  },
  scoreText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 18,
  },
  descriptionText: {
    marginTop: 18,
    fontSize: 13,
    lineHeight: 19,
    color: '#000000DD',
  },
  saveButton: {
    marginTop: 8,
    backgroundColor: '#B9DDAF',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#517A46',
    fontWeight: '800',
    fontSize: 16,
  },
  submittedText: {
    color: '#517A46',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    textAlign: 'center',
  },

});