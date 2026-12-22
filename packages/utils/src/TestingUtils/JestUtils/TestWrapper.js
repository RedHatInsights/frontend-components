import React from 'react';
import PropTypes from 'prop-types';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { IntlProvider } from 'react-intl';

const mockStore = configureStore();

const flattenElements = (children) =>
  React.Children.toArray(children)
    .filter(React.isValidElement)
    .flatMap((child) => (child.type === React.Fragment ? flattenElements(child.props.children) : [child]));

const TestWrapper = ({ children, routerProps = { initialEntries: ['/'] }, componentPath, store = mockStore() }) => {
  // Match Router's treatment of placeholders without dropping fragments used as content.
  const elements = componentPath ? flattenElements(children) : [];
  const nestedRoutes = elements.length > 0 && elements.every((element) => element.type === Route);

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
