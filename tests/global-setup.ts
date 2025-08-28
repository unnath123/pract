import { test as base, TestInfo, Page } from '@playwright/test';
import { FailureUtils } from './utils/failureUtils';

/**
 * Global test setup with automatic failure handling and screenshot capture
 */

// Extend the base test to include automatic failure handling
export const test = base.extend<{}, { 
  autoScreenshotOnFailure: [Page, { scope: 'test' }] 
}>({
  // Global fixture for automatic screenshot capture on test failure
  autoScreenshotOnFailure: [async ({ page }, use, testInfo) => {
    // Clean up old screenshots at the start of test run
    if (testInfo.parallelIndex === 0) {
      FailureUtils.cleanupOldScreenshots(7); // Keep screenshots for 7 days
    }

    await use(page);

    // Capture detailed failure information if test failed
    if (testInfo.status === 'failed' || testInfo.status === 'timedOut') {
      console.log(`❌ Test failed: ${testInfo.title}`);
      
      try {
        // Capture comprehensive failure information
        await FailureUtils.captureDetailedFailureInfo(page, testInfo, {
          parallelIndex: testInfo.parallelIndex,
          retry: testInfo.retry,
          duration: testInfo.duration
        });
        
        // Optionally capture responsive screenshots for UI tests
        if (testInfo.title.toLowerCase().includes('ui') || 
            testInfo.title.toLowerCase().includes('visual') ||
            testInfo.title.toLowerCase().includes('layout')) {
          await FailureUtils.captureResponsiveFailureScreenshots(page, testInfo);
        }
      } catch (error) {
        console.error('Failed to capture failure details:', error);
      }
    }
  }, { scope: 'test' }]
});

// Re-export expect for convenience
export { expect } from '@playwright/test';

