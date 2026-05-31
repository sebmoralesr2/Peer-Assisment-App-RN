import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../../src/features/auth/presentation/store/authStore';

const user = {
  email: 'ana@example.com',
  name: 'Ana Perez',
  role: 'student' as const,
  token: 'token-123',
};

describe('cache de sesion en authStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({ user: null });
  });

  it('escribe el usuario autenticado en AsyncStorage', async () => {
    await useAuthStore.getState().setUser(user);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'auth_user',
      JSON.stringify(user),
    );
    expect(useAuthStore.getState().user).toEqual(user);
  });

  it('restaura la sesion almacenada al iniciar la app', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(JSON.stringify(user));

    await useAuthStore.getState().loadUserFromStorage();

    expect(AsyncStorage.getItem).toHaveBeenCalledWith('auth_user');
    expect(useAuthStore.getState().user).toEqual(user);
  });

  it('invalida el cache al cerrar sesion', async () => {
    useAuthStore.setState({ user });

    await useAuthStore.getState().logout();

    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('auth_user');
    expect(useAuthStore.getState().user).toBeNull();
  });
});
