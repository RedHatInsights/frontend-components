import searchIgnoredStyles from './search-ignored-styles';
import * as tinyglobby from 'tinyglobby';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path, { join } from 'path';

// Mock file discovery to control the inputs
jest.mock('tinyglobby');
const mockTinyglobby = jest.mocked(tinyglobby);

describe('searchIgnoredStyles', () => {
  // Declare mock variables outside beforeEach for shared access
  let mockConsoleLog: jest.SpyInstance;

  beforeEach(() => {
    // Clear all mocks to ensure test isolation
    jest.clearAllMocks();

    // Initialize/reset mock objects and dependencies
    mockConsoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should return webpack alias object for found CSS files', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    mockTinyglobby.globSync.mockReturnValue([
      '/test/node_modules/@patternfly/react-styles/css/components/Button/button.css',
      '/test/node_modules/@patternfly/react-styles/css/utilities/Spacing/spacing.css',
    ]);

    // Act - Execute the function under test
    const result = searchIgnoredStyles('/test');

    // Assert - Verify behavior
    expect(result).toEqual({
      '/test/node_modules/@patternfly/react-styles/css/components/Button/button.css': false,
      '/test/node_modules/@patternfly/react-styles/css/utilities/Spacing/spacing.css': false,
    });
  });

  it('should search in default and additional paths', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    mockTinyglobby.globSync.mockReturnValue([]);

    // Act - Execute the function under test
    searchIgnoredStyles('/test', '/additional/path1', '/additional/path2');

    // Assert - Verify behavior
    // Verify globSync was called for default and additional paths
    expect(mockTinyglobby.globSync).toHaveBeenCalledTimes(3);
    expect(mockTinyglobby.globSync).toHaveBeenCalledWith('**/*.css', { cwd: '/test/node_modules/@patternfly/react-styles', absolute: true });
    expect(mockTinyglobby.globSync).toHaveBeenCalledWith('**/*.css', { cwd: '/additional/path1/@patternfly/react-styles', absolute: true });
    expect(mockTinyglobby.globSync).toHaveBeenCalledWith('**/*.css', { cwd: '/additional/path2/@patternfly/react-styles', absolute: true });
  });

  it('should return empty object when no CSS files found', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    mockTinyglobby.globSync.mockReturnValue([]);

    // Act - Execute the function under test
    const result = searchIgnoredStyles('/test');

    // Assert - Verify behavior
    expect(result).toEqual({});
  });

  it('should log warning when no CSS files found', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    mockTinyglobby.globSync.mockReturnValue([]);

    // Act - Execute the function under test
    searchIgnoredStyles('/test');

    // Assert - Verify behavior
    expect(mockConsoleLog).toHaveBeenCalledWith(expect.stringContaining('No PF CSS assets found!'));
  });

  it('should handle multiple CSS files from different paths', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    mockTinyglobby.globSync
      .mockReturnValueOnce(['/test/node_modules/@patternfly/react-styles/css/button.css'])
      .mockReturnValueOnce(['/path1/@patternfly/react-styles/css/form.css'])
      .mockReturnValueOnce(['/path2/@patternfly/react-styles/css/table.css']);

    // Act - Execute the function under test
    const result = searchIgnoredStyles('/test', '/path1', '/path2');

    // Assert - Verify behavior
    expect(result).toEqual({
      '/test/node_modules/@patternfly/react-styles/css/button.css': false,
      '/path1/@patternfly/react-styles/css/form.css': false,
      '/path2/@patternfly/react-styles/css/table.css': false,
    });
  });

  it('should handle empty additional paths array', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    mockTinyglobby.globSync.mockReturnValue([]);

    // Act - Execute the function under test
    const result = searchIgnoredStyles('/test');

    // Assert - Verify behavior
    expect(mockTinyglobby.globSync).toHaveBeenCalledTimes(1);
    expect(result).toEqual({});
  });

  it('should create correct glob patterns', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    mockTinyglobby.globSync.mockReturnValue([]);

    // Act - Execute the function under test
    searchIgnoredStyles('/root', '/custom/modules', '/another/modules');

    // Assert - Verify behavior
    // Verify the exact glob patterns generated
    expect(mockTinyglobby.globSync).toHaveBeenCalledWith('**/*.css', { cwd: '/root/node_modules/@patternfly/react-styles', absolute: true });
    expect(mockTinyglobby.globSync).toHaveBeenCalledWith('**/*.css', { cwd: '/custom/modules/@patternfly/react-styles', absolute: true });
    expect(mockTinyglobby.globSync).toHaveBeenCalledWith('**/*.css', { cwd: '/another/modules/@patternfly/react-styles', absolute: true });
  });

  // Test documented functionality from our documentation
  it('should match documentation behavior', () => {
    // Arrange - Setup test data (mocks already configured in beforeEach)
    // This validates our documentation is accurate
    mockTinyglobby.globSync.mockReturnValue(['/test/node_modules/@patternfly/react-styles/css/components/Button/button.css']);

    // Act - Execute the function under test
    const result = searchIgnoredStyles('/test');

    // Assert - Verify behavior
    // Verify it returns a webpack alias object
    expect(typeof result).toBe('object');
    expect(result).not.toBeNull();

    // Verify CSS files are mapped to false (ignored)
    Object.values(result).forEach((value) => {
      expect(value).toBe(false);
    });

    // Verify paths contain PatternFly styles
    Object.keys(result).forEach((key) => {
      expect(key).toContain('@patternfly/react-styles');
      expect(key).toContain('.css');
    });
  });

  it('should find CSS files under a root containing parentheses', () => {
    const sandbox = mkdtempSync(join(tmpdir(), 'fec-pf-css-'));
    try {
      const app = join(sandbox, 'app(1)');
      const buttonCss = join(app, 'node_modules/@patternfly/react-styles/css/components/Button/button.css');
      mkdirSync(join(app, 'node_modules/@patternfly/react-styles/css/components/Button'), { recursive: true });
      writeFileSync(buttonCss, '');

      mockTinyglobby.globSync.mockImplementation(jest.requireActual('tinyglobby').globSync);
      const result = searchIgnoredStyles(app);

      expect(result).toEqual({ [buttonCss]: false });
    } finally {
      rmSync(sandbox, { recursive: true, force: true });
    }
  });
});
