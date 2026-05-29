import { getRoleLabel, mapBackendRole } from '../../src/core/utils/roleMapper';

describe('roleMapper', () => {
  it('normaliza roles de backend en ingles y espanol', () => {
    expect(mapBackendRole(' student ')).toBe('student');
    expect(mapBackendRole('Estudiante')).toBe('student');
    expect(mapBackendRole('TEACHER')).toBe('teacher');
    expect(mapBackendRole('profesor')).toBe('teacher');
  });

  it('entrega etiquetas visibles por rol y rechaza roles invalidos', () => {
    expect(getRoleLabel('student')).toBe('Estudiante');
    expect(getRoleLabel('teacher')).toBe('Docente');
    expect(() => mapBackendRole('admin')).toThrow(/Rol inv.lido/);
  });
});
