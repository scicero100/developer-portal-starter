# Test Coverage Analysis & Recommendations

## Executive Summary

**Current Test Coverage: 0%**

This developer portal has **no testing infrastructure** in place, despite the PR template requiring tests for all new/updated code. Only 2 custom source files exist (`theme.ts` and `components/Counter.tsx`), but several critical areas need test coverage.

---

## Current State

### Testing Infrastructure
- ❌ No testing framework installed (Jest, Vitest, etc.)
- ❌ No test files exist
- ❌ No test scripts in package.json
- ❌ No test configuration files
- ✅ PR template mentions testing requirements (not enforced)

### Source Code Files
1. **`components/Counter.tsx`** (15 lines) - React component with state management
2. **`theme.ts`** (184 lines) - Theme configuration object
3. **`siteConfig.yaml`** - Portal configuration
4. **`sidebars.yaml`** - Navigation configuration
5. **OpenAPI Specifications:**
   - `openapi/unity.yaml` (1,254 lines)
   - `openapi/publicunity.yaml` (1,495 lines)

---

## Critical Test Coverage Gaps

### 1. **React Components** (Priority: HIGH)

#### `components/Counter.tsx`
**Current Coverage: 0%**

**What needs testing:**
- ✅ Component renders without crashing
- ✅ Initial count displays as 0
- ✅ Count increments when button is clicked
- ✅ Multiple clicks increment count correctly
- ✅ Component styling is applied correctly

**Why it matters:**
- This is a custom React component that demonstrates the pattern for future components
- User interactions (button clicks) can break easily
- State management needs validation

**Recommended test file:** `components/__tests__/Counter.test.tsx`

---

### 2. **Theme Configuration** (Priority: MEDIUM)

#### `theme.ts`
**Current Coverage: 0%**

**What needs testing:**
- ✅ Theme object exports correctly
- ✅ All required theme properties are defined
- ✅ Color values are valid hex/rgba formats
- ✅ Dependent color functions (lighten, hover) execute without errors
- ✅ Typography font sizes are valid CSS values
- ✅ No circular dependencies in theme references
- ✅ Theme structure matches Redocly's expected schema

**Why it matters:**
- Invalid theme configuration can break the entire portal
- Color functions using `polished` library could fail at runtime
- Theme object structure must match framework expectations

**Recommended test file:** `__tests__/theme.test.ts`

---

### 3. **Configuration Validation** (Priority: MEDIUM-HIGH)

#### `siteConfig.yaml`
**Current Coverage: 0%**

**What needs testing:**
- ✅ YAML file is valid and parseable
- ✅ Required fields are present (meta, logo, nav, footer)
- ✅ External links are valid URLs
- ✅ Internal page references exist
- ✅ OpenAPI definition paths are correct
- ✅ Font URLs (Google Fonts) are accessible

**Why it matters:**
- Invalid YAML breaks the build process
- Broken links lead to poor user experience
- Missing OpenAPI files cause build failures

**Recommended test file:** `__tests__/siteConfig.test.ts`

---

### 4. **OpenAPI Specification Validation** (Priority: HIGH)

#### `openapi/unity.yaml` & `openapi/publicunity.yaml`
**Current Coverage: 0%**

**What needs testing:**
- ✅ OpenAPI specs are valid YAML
- ✅ Specs conform to OpenAPI 3.0/3.1 specification
- ✅ No duplicate operationIds
- ✅ All $ref references resolve correctly
- ✅ Required fields are present in schemas
- ✅ Example values match schema definitions
- ✅ Response codes are valid HTTP status codes
- ✅ Security schemes are properly defined

**Why it matters:**
- **This is the core content of the portal** - API documentation
- Invalid OpenAPI specs break the API reference pages
- Validation catches errors before they reach production
- ~2,750 lines of API definitions need validation

**Recommended test file:** `__tests__/openapi.test.ts`

**Suggested tools:**
- `@redocly/openapi-core` (already part of Redocly ecosystem)
- `openapi-schema-validator`
- `swagger-parser`

---

### 5. **Build Process** (Priority: HIGH)

**Current Coverage: 0%**

**What needs testing:**
- ✅ Portal builds successfully (`yarn build`)
- ✅ No build warnings or errors
- ✅ Build output directory is created
- ✅ Build process completes within reasonable time
- ✅ All assets are included in build output

**Why it matters:**
- Build failures block deployments
- Early detection prevents broken production releases
- CI/CD pipeline needs reliable build validation

**Recommended test file:** `__tests__/build.test.ts`

---

### 6. **Link Integrity** (Priority: MEDIUM)

**Current Coverage: 0%**

**What needs testing:**
- ✅ All internal markdown links resolve correctly
- ✅ All images exist at specified paths
- ✅ Footer links are valid
- ✅ Navigation links point to existing pages
- ✅ No broken cross-references in documentation

**Why it matters:**
- Broken links damage credibility and user experience
- 20+ markdown files with potential cross-references
- Image paths can break during refactoring

**Recommended test file:** `__tests__/links.test.ts`

---

### 7. **Accessibility** (Priority: MEDIUM)

**Current Coverage: 0%**

**What needs testing:**
- ✅ Custom components meet WCAG 2.1 AA standards
- ✅ Color contrast ratios are sufficient
- ✅ Interactive elements have accessible labels
- ✅ Keyboard navigation works correctly

**Why it matters:**
- Developer portals should be accessible to all users
- Accessibility is increasingly a legal requirement
- Counter component button needs proper ARIA attributes

**Recommended test file:** `components/__tests__/Counter.a11y.test.tsx`

---

## Recommended Testing Stack

### Core Framework
```json
{
  "devDependencies": {
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.1.5",
    "@testing-library/user-event": "^14.5.1",
    "@types/jest": "^29.5.11",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0",
    "ts-jest": "^29.1.1"
  }
}
```

### Additional Tools
- **OpenAPI validation:** `@redocly/cli` (for linting OpenAPI specs)
- **Accessibility testing:** `jest-axe` or `@axe-core/react`
- **YAML validation:** `js-yaml`, `ajv` (JSON Schema validation)
- **Link checking:** Custom implementation or `broken-link-checker`

### Jest Configuration
Create `jest.config.js`:
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  roots: ['<rootDir>'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: [
    'components/**/*.{ts,tsx}',
    'theme.ts',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  coverageThresholds: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

---

## Implementation Priority

### Phase 1: Foundation (Week 1)
1. ✅ Set up Jest + React Testing Library
2. ✅ Add test scripts to package.json
3. ✅ Create basic test structure
4. ✅ Write tests for Counter component (highest value, demonstrates pattern)

### Phase 2: Core Validation (Week 2)
1. ✅ OpenAPI specification validation tests (critical for portal functionality)
2. ✅ Theme configuration tests
3. ✅ siteConfig.yaml validation tests

### Phase 3: Quality Assurance (Week 3)
1. ✅ Build process tests
2. ✅ Link integrity tests
3. ✅ Accessibility tests

### Phase 4: CI/CD Integration (Week 4)
1. ✅ Add GitHub Actions workflow for test execution
2. ✅ Set up coverage reporting (Codecov, Coveralls)
3. ✅ Enforce coverage thresholds in CI
4. ✅ Add pre-commit hooks for running tests

---

## Sample Test Scripts for package.json

```json
{
  "scripts": {
    "start": "redocly-portal develop -p 3000",
    "build": "redocly-portal build",
    "clean": "redocly-portal clean",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --ci --coverage --maxWorkers=2",
    "lint:openapi": "redocly lint openapi/*.yaml"
  }
}
```

---

## Example Test File: Counter Component

```typescript
// components/__tests__/Counter.test.tsx
import * as React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Counter } from '../Counter';

describe('Counter', () => {
  it('renders without crashing', () => {
    render(<Counter />);
    expect(screen.getByText(/Clicks:/)).toBeInTheDocument();
  });

  it('displays initial count of 0', () => {
    render(<Counter />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('increments count when button is clicked', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    const button = screen.getByRole('button', { name: /Click/i });
    await user.click(button);

    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('increments count multiple times', async () => {
    const user = userEvent.setup();
    render(<Counter />);

    const button = screen.getByRole('button', { name: /Click/i });
    await user.click(button);
    await user.click(button);
    await user.click(button);

    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
```

---

## Example Test File: OpenAPI Validation

```typescript
// __tests__/openapi.test.ts
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { bundle } from '@redocly/openapi-core';

describe('OpenAPI Specifications', () => {
  const specFiles = [
    'openapi/unity.yaml',
    'openapi/publicunity.yaml'
  ];

  specFiles.forEach((specPath) => {
    describe(specPath, () => {
      it('is valid YAML', () => {
        const content = fs.readFileSync(specPath, 'utf8');
        expect(() => yaml.load(content)).not.toThrow();
      });

      it('conforms to OpenAPI specification', async () => {
        const { bundle: bundledSpec, problems } = await bundle({
          ref: specPath,
        });

        const errors = problems.filter(p => p.severity === 'error');
        expect(errors).toHaveLength(0);
      });

      it('has no duplicate operationIds', () => {
        const content = fs.readFileSync(specPath, 'utf8');
        const spec = yaml.load(content) as any;

        const operationIds = new Set<string>();
        const duplicates: string[] = [];

        Object.values(spec.paths || {}).forEach((pathItem: any) => {
          Object.values(pathItem).forEach((operation: any) => {
            if (operation.operationId) {
              if (operationIds.has(operation.operationId)) {
                duplicates.push(operation.operationId);
              }
              operationIds.add(operation.operationId);
            }
          });
        });

        expect(duplicates).toHaveLength(0);
      });
    });
  });
});
```

---

## Metrics & Success Criteria

### Target Coverage Goals
- **Unit Test Coverage:** 90%+ for custom components
- **Integration Tests:** All configuration files validated
- **API Spec Validation:** 100% of OpenAPI files validated
- **Build Tests:** Passing on every commit

### Quality Gates (CI/CD)
- ✅ All tests pass
- ✅ Test coverage meets 80% threshold
- ✅ No OpenAPI validation errors
- ✅ Build completes successfully
- ✅ No accessibility violations

---

## Maintenance Recommendations

1. **Run tests on every commit** - Set up pre-commit hooks
2. **Require tests for new components** - Enforce through PR reviews
3. **Weekly OpenAPI validation** - Catch spec drift early
4. **Monthly link integrity checks** - Prevent documentation rot
5. **Quarterly accessibility audits** - Maintain WCAG compliance

---

## Cost-Benefit Analysis

### Benefits of Adding Tests
- ✅ **Prevent regressions** when updating dependencies (especially Redocly framework)
- ✅ **Faster debugging** - tests pinpoint exactly what broke
- ✅ **Confidence in refactoring** - safe to improve code structure
- ✅ **Documentation** - tests show how components should be used
- ✅ **Catch OpenAPI errors** before users see broken API docs
- ✅ **Align with PR template requirements** - currently ignored

### Time Investment
- **Initial setup:** ~4-6 hours
- **Writing initial tests:** ~8-12 hours
- **Per new component:** ~1-2 hours additional test time
- **ROI:** Pays for itself after first prevented production bug

---

## Conclusion

The codebase currently has **zero test coverage**, which creates risks despite the small amount of custom code. The highest-priority areas are:

1. **OpenAPI validation** (2,750 lines of API specs are the portal's core value)
2. **Counter component tests** (demonstrates pattern for future components)
3. **Configuration validation** (prevents build failures)
4. **Build process testing** (critical for CI/CD)

Implementing the recommended testing infrastructure will:
- Align actual practices with PR template requirements
- Prevent regressions during framework upgrades
- Catch errors in API specifications before publication
- Establish testing patterns for future development
- Enable confident refactoring and improvements

**Next Steps:** Begin with Phase 1 (Foundation) to set up Jest and write Counter component tests, demonstrating the testing pattern for the team.
