# Enhanced Failure Handling and Screenshot Capture

This document explains the enhanced failure handling and automatic screenshot capture system implemented in this Playwright project.

## Features

### 🔧 Automatic Screenshot Capture
- **Automatic on Failure**: Screenshots are automatically captured when tests fail
- **Full Page Capture**: Screenshots include the entire page, not just the viewport
- **Enhanced Configuration**: Improved settings in `playwright.config.ts` for better debugging

### 📸 Advanced Screenshot Utilities
- **Multiple Screenshot Types**: Element-specific, responsive, and debug screenshots
- **Organized Storage**: Screenshots are saved in organized directories with timestamps
- **Cleanup Management**: Automatic cleanup of old screenshots to manage disk space

### 🛠️ Comprehensive Failure Information
- **Detailed Failure Reports**: JSON files with comprehensive test failure information
- **Browser State Capture**: Local storage, session storage, console logs, and page information
- **Context Information**: Test metadata, browser details, and custom debugging info

## Files Overview

### Core Files
- `playwright.config.ts` - Enhanced configuration with improved screenshot settings
- `tests/utils/failureUtils.ts` - Main utility class for failure handling
- `tests/global-setup.ts` - Global test setup with automatic failure handling
- `tests/failure-handling-example.spec.ts` - Examples showing different failure scenarios

### Directory Structure
```
test-results/
├── failure-screenshots/     # Screenshots captured on test failures
│   ├── FAIL_test_name_*.png
│   ├── FAIL_INFO_*.json
│   └── element_*.png
└── screenshots/             # Manual/debug screenshots
    └── debug_*.png
```

## Usage Examples

### 1. Automatic Failure Capture
```typescript
import { test, expect } from './global-setup';

test('my test', async ({ page }) => {
  // If this test fails, screenshots will be automatically captured
  await expect(page.locator('h1')).toHaveText('Expected text');
});
```

### 2. Manual Screenshot Capture
```typescript
import { FailureUtils } from './utils/failureUtils';

test('manual screenshot example', async ({ page }) => {
  // Capture screenshot at any point
  await FailureUtils.quickScreenshot(page, 'debug_point');
  
  // Capture element-specific screenshot
  await FailureUtils.captureElementScreenshot(page, '.important-element', 'element_debug');
});
```

### 3. Detailed Failure Information
```typescript
test('detailed failure info', async ({ page }, testInfo) => {
  try {
    // Your test logic here
    await page.click('.non-existent-button');
  } catch (error) {
    // Manually capture comprehensive failure info
    await FailureUtils.captureDetailedFailureInfo(page, testInfo, {
      customContext: 'Additional debugging information',
      stepAttempted: 'Clicking submit button'
    });
    throw error;
  }
});
```

### 4. Responsive Screenshots
```typescript
test('responsive UI test', async ({ page }) => {
  // Tests with "ui", "visual", or "layout" in the name automatically
  // capture responsive screenshots on failure
  await expect(page.locator('.responsive-element')).toBeVisible();
});
```

## Configuration Options

### Playwright Config Enhanced Settings
```typescript
// In playwright.config.ts
screenshot: {
  mode: 'only-on-failure',
  fullPage: true
},
video: {
  mode: 'retain-on-failure',
  size: { width: 1280, height: 720 }
},
trace: 'retain-on-failure'
```

### FailureUtils Options
```typescript
// Cleanup old screenshots (default: 7 days)
FailureUtils.cleanupOldScreenshots(7);

// Quick debug screenshot
FailureUtils.quickScreenshot(page, 'debug_name');

// Element screenshot
FailureUtils.captureElementScreenshot(page, '.selector', 'element_name');

// Responsive screenshots
FailureUtils.captureResponsiveFailureScreenshots(page, testInfo);

// Comprehensive failure info
FailureUtils.captureDetailedFailureInfo(page, testInfo, customInfo);
```

## Benefits

### 🔍 Better Debugging
- Immediate visual feedback when tests fail
- Comprehensive failure context for faster debugging
- Multiple screenshot types for different debugging needs

### 📊 Enhanced Reporting
- Detailed JSON reports with all relevant information
- Screenshots organized by test name and timestamp
- Browser state capture for complete debugging context

### 🧹 Maintenance
- Automatic cleanup of old screenshots
- Organized file structure
- Configurable retention policies

### 🚀 Developer Experience
- Automatic capture without manual intervention
- Easy integration with existing tests
- Flexible manual capture options for debugging

## Running Tests with Enhanced Failure Handling

```bash
# Run tests with automatic failure capture
npx playwright test

# Run specific test file with failure handling
npx playwright test failure-handling-example.spec.ts

# Run with headed browser to see failures in real-time
npx playwright test --headed

# Debug mode with enhanced failure info
npx playwright test --debug
```

## Best Practices

1. **Use Automatic Capture**: Let the global setup handle most failure screenshots
2. **Manual Capture for Debug**: Use `quickScreenshot()` for debugging during development
3. **Element Screenshots**: Use element-specific screenshots for component debugging
4. **Clean Up Regularly**: The system automatically cleans up old screenshots, but you can adjust retention
5. **Custom Context**: Add relevant context information when manually capturing failure details

## Troubleshooting

### Screenshots Not Being Captured
- Check that the `test-results` directory is writable
- Verify the global setup is properly imported
- Ensure tests are using the extended test function from `global-setup.ts`

### Performance Impact
- Screenshot capture adds minimal overhead to failed tests only
- Automatic cleanup prevents disk space issues
- Responsive screenshots only trigger for UI-related tests

### File Organization
- Screenshots are automatically organized by timestamp and test name
- JSON failure info files contain comprehensive debugging information
- Use the cleanup function to manage storage space

