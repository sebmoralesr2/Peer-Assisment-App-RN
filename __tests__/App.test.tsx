/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('../src/app/navigation/AppNavigator', () => {
  const MockReact = require('react');
  const { Text } = require('react-native');

  return function MockAppNavigator() {
    return MockReact.createElement(Text, null, 'AppNavigator');
  };
});

test('renders correctly', async () => {
  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(<App />);
  });
});
