import { apiClient } from '../../src/core/network/apiClient';
import { HomeRemoteDataSource } from '../../src/features/home/data/datasources/HomeRemoteDataSource';
import { HomeRepositoryImpl } from '../../src/features/home/data/repositories/HomeRepositoryImpl';
import { UploadCsvAndCreateGroupsUseCase } from '../../src/features/home/domain/usecases/UploadCsvAndCreateGroupsUseCase';
import { GetStudentGroupsWithPeersUseCase } from '../../src/features/home/domain/usecases/GetStudentGroupsWithPeersUseCase';
import { GetStudentActiveAssessmentsUseCase } from '../../src/features/home/domain/usecases/GetStudentActiveAssessmentsUseCase';
import { GetStudentPublishedResultsUseCase } from '../../src/features/home/domain/usecases/GetStudentPublishedResultsUseCase';
import { AssessmentsRemoteDataSource } from '../../src/features/assessments/data/datasources/AssessmentsRemoteDataSource';
import { AssessmentsRepositoryImpl } from '../../src/features/assessments/data/repositories/AssessmentsRepositoryImpl';
import { CreateAssessmentUseCase } from '../../src/features/assessments/domain/usecases/CreateAssessmentUseCase';
import { SubmitAssessmentResponsesUseCase } from '../../src/features/assessments/domain/usecases/SubmitAssessmentResponsesUseCase';
import { GetAssessmentResponsesUseCase } from '../../src/features/assessments/domain/usecases/GetAssessmentResponsesUseCase';
import { PublishAssessmentResultsUseCase } from '../../src/features/assessments/domain/usecases/PublishAssessmentResultsUseCase';

jest.mock('../../src/core/network/apiClient', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const token = 'token-pruebas';
const teacherEmail = 'profe@example.com';
const studentEmail = 'ana@example.com';
const peerEmail = 'luis@example.com';

function mockInsertResponse() {
  return Promise.resolve({ data: { inserted: [{ _id: 'inserted-id' }] } });
}

describe('integracion academica y evaluacion con HTTP mock', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('procesa CSV, crea evaluacion, carga datos del estudiante, envia respuestas y publica resultados', async () => {
    const homeRepository = new HomeRepositoryImpl(new HomeRemoteDataSource());
    const assessmentsRepository = new AssessmentsRepositoryImpl(
      new AssessmentsRemoteDataSource(),
    );

    const uploadCsv = new UploadCsvAndCreateGroupsUseCase(homeRepository);
    const getStudentGroups = new GetStudentGroupsWithPeersUseCase(homeRepository);
    const getActiveAssessments = new GetStudentActiveAssessmentsUseCase(homeRepository);
    const getPublishedResults = new GetStudentPublishedResultsUseCase(homeRepository);
    const createAssessment = new CreateAssessmentUseCase(assessmentsRepository);
    const submitResponses = new SubmitAssessmentResponsesUseCase(assessmentsRepository);
    const getAssessmentResponses = new GetAssessmentResponsesUseCase(assessmentsRepository);
    const publishResults = new PublishAssessmentResultsUseCase(assessmentsRepository);

    const csv = [
      'unused,GroupName,GroupCode,unused,unused,FirstName,LastName,StudentEmail',
      `x,Grupo A,GRP_2026_101,x,x,Ana,Perez,${studentEmail}`,
      `x,Grupo A,GRP_2026_101,x,x,Luis,Rojas,${peerEmail}`,
    ].join('\n');

    (apiClient.post as jest.Mock)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse)
      .mockImplementationOnce(mockInsertResponse);

    await uploadCsv.execute(csv, teacherEmail, token);

    expect(apiClient.post).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('/insert'),
      expect.objectContaining({ tableName: 'Courses' }),
      expect.objectContaining({
        headers: { Authorization: `Bearer ${token}` },
      }),
    );
    expect(apiClient.post).toHaveBeenCalledWith(
      expect.stringContaining('/insert'),
      expect.objectContaining({ tableName: 'GroupMembers' }),
      expect.any(Object),
    );

    await createAssessment.execute(token, {
      assessmentName: 'Evaluacion Sprint',
      category: 'Pares',
      courseCode: '101',
      courseName: 'Curso 101',
      teacherEmail,
      visibility: true,
      startAt: '2020-01-01T00:00:00.000Z',
      endAt: '2099-01-01T00:00:00.000Z',
      status: true,
    });

    expect(apiClient.post).toHaveBeenLastCalledWith(
      expect.stringContaining('/insert'),
      expect.objectContaining({
        tableName: 'Assessments',
        records: [
          expect.objectContaining({
            AssessmentName: 'Evaluacion Sprint',
            CourseCode: 101,
            TeacherEmail: teacherEmail,
          }),
        ],
      }),
      expect.any(Object),
    );

    (apiClient.get as jest.Mock)
      .mockResolvedValueOnce({
        data: [
          {
            CourseCode: '101',
            GroupCode: 'GRP_2026_101',
            GroupName: 'Grupo A',
            StudentEmail: studentEmail,
            StudentName: 'Ana Perez',
            TeacherEmail: teacherEmail,
          },
        ],
      })
      .mockResolvedValueOnce({
        data: [
          {
            CourseCode: '101',
            GroupCode: 'GRP_2026_101',
            GroupName: 'Grupo A',
            StudentEmail: studentEmail,
            StudentName: 'Ana Perez',
            TeacherEmail: teacherEmail,
          },
          {
            CourseCode: '101',
            GroupCode: 'GRP_2026_101',
            GroupName: 'Grupo A',
            StudentEmail: peerEmail,
            StudentName: 'Luis Rojas',
            TeacherEmail: teacherEmail,
          },
        ],
      });

    const groups = await getStudentGroups.execute(studentEmail, token);

    expect(groups).toEqual([
      expect.objectContaining({
        GroupCode: 'GRP_2026_101',
        PeerCount: 1,
        Peers: [expect.objectContaining({ StudentEmail: peerEmail })],
      }),
    ]);

    (apiClient.get as jest.Mock)
      .mockResolvedValueOnce({
        data: [
          {
            CourseCode: '101',
            GroupCode: 'GRP_2026_101',
            GroupName: 'Grupo A',
            StudentEmail: studentEmail,
            StudentName: 'Ana Perez',
            TeacherEmail: teacherEmail,
          },
        ],
      })
      .mockResolvedValueOnce({
        data: [
          {
            CourseCode: '101',
            GroupCode: 'GRP_2026_101',
            GroupName: 'Grupo A',
            StudentEmail: studentEmail,
            StudentName: 'Ana Perez',
            TeacherEmail: teacherEmail,
          },
          {
            CourseCode: '101',
            GroupCode: 'GRP_2026_101',
            GroupName: 'Grupo A',
            StudentEmail: peerEmail,
            StudentName: 'Luis Rojas',
            TeacherEmail: teacherEmail,
          },
        ],
      })
      .mockResolvedValueOnce({
        data: [
          {
            _id: 'assessment-1',
            AssessmentName: 'Evaluacion Sprint',
            CourseCode: 101,
            CourseName: 'Curso 101',
            GroupCode: 'GRP_2026_101',
            StartAt: '2020-01-01T00:00:00.000Z',
            EndAt: '2099-01-01T00:00:00.000Z',
            Status: true,
          },
        ],
      });

    const activeAssessments = await getActiveAssessments.execute(studentEmail, token);

    expect(activeAssessments).toHaveLength(1);
    expect(activeAssessments[0]).toEqual(
      expect.objectContaining({
        _id: 'assessment-1',
        AssessmentName: 'Evaluacion Sprint',
      }),
    );

    await submitResponses.execute(token, [
      {
        AssessmentId: 'assessment-1',
        EvaluatorEmail: studentEmail,
        EvaluatedEmail: peerEmail,
        EvaluatedName: 'Luis Rojas',
        GroupCode: 'GRP_2026_101',
        CourseCode: 101,
        p_score: 5,
        c_score: 4,
        cm_score: 5,
        a_score: 4,
      },
    ]);

    expect(apiClient.post).toHaveBeenLastCalledWith(
      expect.stringContaining('/insert'),
      expect.objectContaining({
        tableName: 'AssessmentResponses',
        records: [expect.objectContaining({ EvaluatedEmail: peerEmail })],
      }),
      expect.any(Object),
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce({
      data: [
        {
          AssessmentId: 'assessment-1',
          AssessmentName: 'Evaluacion Sprint',
          EvaluatedEmail: peerEmail,
          EvaluatedName: 'Luis Rojas',
          GroupCode: 'GRP_2026_101',
          CourseCode: 101,
          p_score: 5,
          c_score: 4,
          cm_score: 5,
          a_score: 4,
        },
      ],
    });

    const summarizedResponses = await getAssessmentResponses.execute(
      token,
      'assessment-1',
    );

    expect(summarizedResponses).toEqual([
      expect.objectContaining({
        email: peerEmail,
        average: 4.5,
      }),
    ]);

    await publishResults.execute(token, summarizedResponses);

    expect(apiClient.post).toHaveBeenLastCalledWith(
      expect.stringContaining('/insert'),
      expect.objectContaining({
        tableName: 'AssessmentResults',
        records: [
          expect.objectContaining({
            StudentEmail: peerEmail,
            g_avg: 4.5,
            Published: true,
          }),
        ],
      }),
      expect.any(Object),
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce({
      data: [
        {
          AssessmentName: 'Evaluacion Sprint',
          CourseCode: 101,
          StudentEmail: peerEmail,
          g_avg: 4.5,
          Published: true,
        },
      ],
    });

    const publishedResults = await getPublishedResults.execute(peerEmail, token);

    expect(publishedResults).toEqual([
      expect.objectContaining({
        AssessmentName: 'Evaluacion Sprint',
        g_avg: 4.5,
        Published: true,
      }),
    ]);
  });
});
