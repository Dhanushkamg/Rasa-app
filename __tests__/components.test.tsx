import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { Provider } from 'react-redux';

import { EmptyState } from '@/shared/components/EmptyState';
import { store } from '@/store';

jest.mock('@expo/vector-icons', () => ({
  Feather: 'Feather',
}));

describe('EmptyState component', () => {
  it('renders title, description, and triggers action callback', async () => {
    const onAction = jest.fn();

    const { getByText } = await render(
      <Provider store={store}>
        <EmptyState
          title="No Saved Favourites Yet"
          description="Bookmark recipes to see them here."
          actionLabel="Discover Recipes"
          onAction={onAction}
        />
      </Provider>
    );

    expect(getByText('No Saved Favourites Yet')).toBeTruthy();
    expect(getByText('Bookmark recipes to see them here.')).toBeTruthy();

    fireEvent.press(getByText('Discover Recipes'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
