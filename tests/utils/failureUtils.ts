import { Page, TestInfo } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Enhanced utilities for handling test failures with comprehensive screenshot and debugging capabilities
 */
export class FailureUtils {
  private static screenshotCounter = 0;

  /**
   * Creates the screenshots directory if it doesn't exist
   */
  private static ensureScreenshotDirectory(): string {
    const screenshotDir = path.join(process.cwd(), 'test-results', 'failure-screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }
    return screenshotDir;
  }

  /**
   * Captures a detailed screenshot when a test fails
   * @param page - The Playwright page object
   * @param testInfo - Test information from Playwright
   * @param customName - Optional custom name for the screenshot
   */
  static async captureFailureScreenshot(
    page: Page, 
    testInfo: TestInfo, 
    customName?: string
  ): Promise<string> {
    const screenshotDir = this.ensureScreenshotDirectory();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const testName = testInfo.title.replace(/[^a-zA-Z0-9]/g, '_');
    const browserName = testInfo.project.name;
    
    const fileName = customName 
      ? `${customName}_${timestamp}.png`
      : `FAIL_${testName}_${browserName}_${timestamp}.png`;
    
    const screenshotPath = path.join(screenshotDir, fileName);
    
    try {
      await page.screenshot({
        path: screenshotPath,
        fullPage: true,
        animations: 'disabled',
        caret: 'hide'
      });
      
      console.log(`📸 Failure screenshot saved: ${screenshotPath}`);
      return screenshotPath;
    } catch (error) {
      console.error(`Failed to capture screenshot: ${error}`);
      return '';
    }
  }

  /**
   * Captures multiple screenshots with different viewport sizes for responsive testing
   */
  static async captureResponsiveFailureScreenshots(
    page: Page, 
    testInfo: TestInfo
  ): Promise<string[]> {
    const viewports = [
      { width: 1920, height: 1080, name: 'desktop' },
      { width: 768, height: 1024, name: 'tablet' },
      { width: 375, height: 667, name: 'mobile' }
    ];
    
    const screenshots: string[] = [];
    
    for (const viewport of viewports) {
      try {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.waitForTimeout(500); // Allow layout to settle
        
        const screenshotPath = await this.captureFailureScreenshot(
          page, 
          testInfo, 
          `responsive_${viewport.name}`
        );
        
        if (screenshotPath) {
          screenshots.push(screenshotPath);
        }
      } catch (error) {
        console.error(`Failed to capture ${viewport.name} screenshot: ${error}`);
      }
    }
    
    return screenshots;
  }

  /**
   * Captures screenshot with browser console logs and network information
   */
  static async captureDetailedFailureInfo(
    page: Page, 
    testInfo: TestInfo,
    additionalInfo?: Record<string, any>
  ): Promise<void> {
    const screenshotDir = this.ensureScreenshotDirectory();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const testName = testInfo.title.replace(/[^a-zA-Z0-9]/g, '_');
    
    // Capture screenshot
    await this.captureFailureScreenshot(page, testInfo);
    
    // Collect console logs (if available)
    const consoleLogs = await page.evaluate(() => {
      return window.console ? window.console.toString() : 'Console not available';
    }).catch(() => 'Could not collect console logs');
    
    // Get current URL and page title
    const currentUrl = page.url();
    const pageTitle = await page.title().catch(() => 'Could not get page title');
    
    // Get local storage (if available)
    const localStorage = await page.evaluate(() => {
      try {
        return JSON.stringify(window.localStorage);
      } catch {
        return 'Local storage not accessible';
      }
    }).catch(() => 'Could not access local storage');
    
    // Get session storage (if available)
    const sessionStorage = await page.evaluate(() => {
      try {
        return JSON.stringify(window.sessionStorage);
      } catch {
        return 'Session storage not accessible';
      }
    }).catch(() => 'Could not access session storage');
    
    // Compile failure information
    const failureInfo = {
      testName: testInfo.title,
      testFile: testInfo.file,
      browser: testInfo.project.name,
      timestamp: new Date().toISOString(),
      currentUrl,
      pageTitle,
      viewport: await page.viewportSize(),
      consoleLogs,
      localStorage,
      sessionStorage,
      additionalInfo: additionalInfo || {},
      error: testInfo.error?.message || 'No error message available'
    };
    
    // Save failure information to JSON file
    const infoFileName = `FAIL_INFO_${testName}_${timestamp}.json`;
    const infoFilePath = path.join(screenshotDir, infoFileName);
    
    try {
      fs.writeFileSync(infoFilePath, JSON.stringify(failureInfo, null, 2));
      console.log(`📋 Failure info saved: ${infoFilePath}`);
    } catch (error) {
      console.error(`Failed to save failure info: ${error}`);
    }
  }

  /**
   * Captures a quick screenshot with minimal overhead for debugging
   */
  static async quickScreenshot(page: Page, name: string = 'debug'): Promise<string> {
    this.screenshotCounter++;
    const screenshotDir = this.ensureScreenshotDirectory();
    const timestamp = Date.now();
    const fileName = `${name}_${this.screenshotCounter}_${timestamp}.png`;
    const screenshotPath = path.join(screenshotDir, fileName);
    
    try {
      await page.screenshot({
        path: screenshotPath,
        fullPage: false, // Faster, viewport only
        animations: 'disabled'
      });
      
      console.log(`🔍 Debug screenshot: ${screenshotPath}`);
      return screenshotPath;
    } catch (error) {
      console.error(`Failed to capture debug screenshot: ${error}`);
      return '';
    }
  }

  /**
   * Captures element-specific screenshot for debugging
   */
  static async captureElementScreenshot(
    page: Page, 
    selector: string, 
    name: string = 'element'
  ): Promise<string> {
    const screenshotDir = this.ensureScreenshotDirectory();
    const timestamp = Date.now();
    const fileName = `element_${name}_${timestamp}.png`;
    const screenshotPath = path.join(screenshotDir, fileName);
    
    try {
      const element = page.locator(selector);
      await element.screenshot({
        path: screenshotPath,
        animations: 'disabled'
      });
      
      console.log(`🎯 Element screenshot: ${screenshotPath}`);
      return screenshotPath;
    } catch (error) {
      console.error(`Failed to capture element screenshot: ${error}`);
      return '';
    }
  }

  /**
   * Clean up old screenshots to prevent disk space issues
   */
  static cleanupOldScreenshots(daysToKeep: number = 7): void {
    const screenshotDir = path.join(process.cwd(), 'test-results', 'failure-screenshots');
    
    if (!fs.existsSync(screenshotDir)) {
      return;
    }
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    try {
      const files = fs.readdirSync(screenshotDir);
      let deletedCount = 0;
      
      files.forEach(file => {
        const filePath = path.join(screenshotDir, file);
        const stats = fs.statSync(filePath);
        
        if (stats.mtime < cutoffDate) {
          fs.unlinkSync(filePath);
          deletedCount++;
        }
      });
      
      if (deletedCount > 0) {
        console.log(`🧹 Cleaned up ${deletedCount} old screenshot(s)`);
      }
    } catch (error) {
      console.error(`Failed to cleanup old screenshots: ${error}`);
    }
  }
}

