export type AppRole = 'student' | 'teacher';

export function mapBackendRole(role: string): AppRole {
  const normalizedRole = role.toLowerCase().trim();

  switch (normalizedRole) {
    case 'student':
    case 'estudiante':
      return 'student';

    case 'teacher':
    case 'docente':
    case 'profesor':
      return 'teacher';

    default:
      throw new Error(`Rol inválido: ${role}`);
  }
}

export function getRoleLabel(role: AppRole): string {
  switch (role) {
    case 'student':
      return 'Estudiante';
    case 'teacher':
      return 'Docente';
  }
}