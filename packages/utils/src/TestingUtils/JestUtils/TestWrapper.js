import React from 'react';
import PropTypes from 'prop-types';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { IntlProvider } from 'react-intl';

const mockStore = configureStore();

const areRoutes = (children) =>
  React.Children.toArray(children).every(
    (child) => React.isValidElement(child) && (child.type === Route || (child.type === React.Fragment && areRoutes(child.props.children))),
  );

const TestWrapper = ({ children, routerProps = { initialEntries: ['/'] }, componentPath, store = mockStore() }) => {
  // Keep existing nested route declarations working; ordinary components are route elements.
  const nestedRoutes = componentPath && areRoutes(children);

  return (
    <IntlProvider locale="en">
      <Provider store={store}>
        <MemoryRouter {...routerProps}>
          {componentPath ? (
            <Routes>
              <Route path={componentPath} element={nestedRoutes ? undefined : children}>
                {nestedRoutes ? children : undefined}
              </Route>
            </Routes>
          ) : (
            children
          )}
        </MemoryRouter>
      </Provider>
    </IntlProvider>
  );
};

TestWrapper.propTypes = {
  children: PropTypes.element,
  routerProps: PropTypes.shape({
    initialEntries: PropTypes.array,
  }),
  componentPath: PropTypes.string,
  store: PropTypes.object,
};

export default TestWrapper;
