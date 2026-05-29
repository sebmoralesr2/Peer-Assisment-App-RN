import React from 'react';
import { Alert, Text, TextInput, TouchableOpacity } from 'react-native';
import ReactTestRenderer, { ReactTestInstance } from 'react-test-renderer';
import LoginScreen from '../../src/features/auth/presentation/screens/LoginScreen';
import { apiClient } from '../../src/core/network/apiClient';
import { useAuthStore } from '../../src/features/auth/presentation/store/authStore';

jest.mock('../../src/core/network/apiClient', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn(),
  },
}));

function textContent(node: ReactTestInstance): string {
  return node.findAllByType(Text).map((text) => text.props.children).join('');
}

function findButtonByText(root: ReactTestInstance, label: string) {
  const button = root
    .findAllByType(TouchableOpacity)
    .find((touchable) => textContent(touchable) === label);

  if (!button) {
    throw new Error(`No se encontro el boton ${label}`);
  }

  return button;
}

describe('flujo de LoginScreen', () => {
  const navigation = {
    navigate: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({ user: null });
    jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
  });

  it('valida campos, inicia sesion y guarda el usuario autenticado', async () => {
    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      data: { accessToken: 'access-token', refreshToken: 'refresh-token' },
    });
    (apiClient.get as jest.Mock).mockResolvedValueOnce({
      data: [
        {
          Email: 'ana@example.com',
          Name: 'Ana Perez',
          Role: 'Estudiante',
        },
      ],
    });

    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LoginScreen navigation={navigation as any} route={{} as any} />,
      );
    });

    const root = renderer!.root;
    const [emailInput, passwordInput] = root.findAllByType(TextInput);

    await ReactTestRenderer.act(async () => {
      findButtonByText(root, 'Inicio de Sesión').props.onPress();
    });

    expect(Alert.alert).toHaveBeenCalledWith('Login', 'Ingresa tu correo');

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('ana@example.com');
      passwordInput.props.onChangeText('123456');
    });

    await ReactTestRenderer.act(async () => {
      findButtonByText(root, 'Inicio de Sesión').props.onPress();
    });

    expect(apiClient.post).toHaveBeenCalledWith(expect.stringContaining('/login'), {
      email: 'ana@example.com',
      password: '123456',
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining('/read'),
      expect.objectContaining({
        params: expect.objectContaining({
          tableName: 'Users',
          Email: 'ana@example.com',
        }),
        headers: { Authorization: 'Bearer access-token' },
      }),
    );
    expect(useAuthStore.getState().user).toEqual({
      email: 'ana@example.com',
      name: 'Ana Perez',
      role: 'student',
      token: 'access-token',
      refreshToken: 'refresh-token',
    });
    expect(Alert.alert).toHaveBeenLastCalledWith(
      'Login',
      'Inicio de sesión exitoso',
    );
  });

  it('navega al registro desde el enlace de crear cuenta', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LoginScreen navigation={navigation as any} route={{} as any} />,
      );
    });

    await ReactTestRenderer.act(async () => {
      findButtonByText(renderer!.root, 'Regístrate').props.onPress();
    });

    expect(navigation.navigate).toHaveBeenCalledWith('Register');
  });
});
