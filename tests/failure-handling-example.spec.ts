import { test, expect } from './global-setup';
import { FailureUtils } from './utils/failureUtils';

/**
 * Example test demonstrating enhanced failure handling and screenshot capabilities
 * This test shows different ways to capture screenshots on failures
 */
test.describe('Enhanced Failure Handling Examples', () => {
  
  test.beforeEach(async ({ page }) => {
    // Navigate to a test page
    await page.goto('https://example.com');
    console.log("test3")
  });

  test('should automatically capture screenshot on assertion failure', async ({ page }) => {
    // This test will automatically capture screenshots when it fails
    // due to the global setup we created
    
    await expect(page.locator('h1')).toBeVisible();
    
    // This assertion will fail and trigger automatic screenshot capture
    await expect(page.locator('h1')).toHaveText('This text does not exist');
  });

  test('should capture manual screenshot before critical action', async ({ page }) => {
    // Capture a manual screenshot before a critical action
    await FailureUtils.quickScreenshot(page, 'before_critical_action');
    
    // Perform some action that might fail
    await page.click('button:has-text("Non-existent Button")');
  });

  test('should capture element-specific screenshot', async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Capture screenshot of specific element
    await FailureUtils.captureElementScreenshot(page, 'h1', 'main_heading');
    
    // This will fail and trigger additional screenshots
    await expect(page.locator('h1')).toHaveText('Wrong text');
  });

  test('should capture responsive screenshots on UI failure', async ({ page }) => {
    // This test includes "ui" in the name, so it will automatically
    // capture responsive screenshots on failure
    
    await page.setViewportSize({ width: 1200, height: 800 });
    
    // This assertion will fail and trigger responsive screenshot capture
    await expect(page.locator('.non-existent-element')).toBeVisible();
  });

  test('should demonstrate manual detailed failure capture', async ({ page }, testInfo) => {
    // You can also manually trigger detailed failure capture
    try {
      await page.click('.non-existent-button');
    } catch (error) {
      // Manually capture failure details
      await FailureUtils.captureDetailedFailureInfo(page, testInfo, {
        customError: error.message,
        actionAttempted: 'clicking non-existent button',
        additionalContext: 'This was a manual failure capture example'
      });
      
      // Re-throw the error so the test fails
      throw error;
    }
  });

  test('should capture multiple debug screenshots during test execution', async ({ page }) => {
    // Capture screenshot at different stages of the test
    await FailureUtils.quickScreenshot(page, 'step_1_initial_load');
    
    await page.fill('input[name="search"]', 'test query').catch(() => {
      // Input doesn't exist, but we'll continue
    });
    
    await FailureUtils.quickScreenshot(page, 'step_2_after_input');
    
    // This will trigger the automatic failure screenshot
    await expect(page.locator('.search-results')).toBeVisible();
  });

  test('should handle timeout failures with screenshots', async ({ page }) => {
    // Set a short timeout to force a timeout failure
    await expect(page.locator('.element-that-takes-forever-to-load')).toBeVisible({
      timeout: 2000 // Very short timeout to force failure
    });
  });
});

/**
 * Example of using failure utilities in a regular test scenario
 */
test.describe('Real-world Example with Enhanced Failure Handling', () => {
  
  test('login flow with detailed failure capture', async ({ page }, testInfo) => {
    try {
      // Navigate to login page
      await page.goto('https://example.com/login');
      await FailureUtils.quickScreenshot(page, 'login_page_loaded');
      
      // Fill login form
      await page.fill('#username', 'testuser@example.com');
      await page.fill('#password', 'testpassword');
      await FailureUtils.quickScreenshot(page, 'login_form_filled');
      
      // Submit form
      await page.click('button[type="submit"]');
      
      // Wait for redirect or error
      await page.waitForURL('**/dashboard', { timeout: 5000 });
      
      // Verify successful login
      await expect(page.locator('.user-profile')).toBeVisible();
      
    } catch (error) {
      // If any step fails, capture comprehensive information
      await FailureUtils.captureDetailedFailureInfo(page, testInfo, {
        loginAttempt: {
          username: 'testuser@example.com',
          currentStep: 'Waiting for dashboard redirect',
          currentUrl: page.url()
        }
      });
      
      throw error; // Re-throw to fail the test
    }
  });
});

