import { Page, Locator, expect } from '@playwright/test';

/**
 * Base Page Object Model class that provides common functionality
 * All page objects should extend this class
 */
export abstract class BasePage {
  protected page: Page;
  protected pageUrl: string;
  protected pageTitle: string;

  constructor(page: Page, pageUrl: string = '', pageTitle: string = '') {
    this.page = page;
    this.pageUrl = pageUrl;
    this.pageTitle = pageTitle;
  }

  /**
   * Navigate to the page
   */
  async navigate(): Promise<void> {
    if (!this.pageUrl) {
      throw new Error('Page URL not defined. Override this method or provide pageUrl in constructor.');
    }
    await this.page.goto(this.pageUrl);
    await this.waitForPageLoad();
  }

  /**
   * Wait for page to load completely
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get page title
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Get current URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Verify page is loaded by checking title or URL
   */
  async verifyPageLoaded(): Promise<void> {
    if (this.pageTitle) {
      await expect(this.page).toHaveTitle(this.pageTitle);
    }
    if (this.pageUrl) {
      expect(this.page.url()).toContain(this.pageUrl);
    }
  }

  /**
   * Take screenshot
   */
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ 
      path: `test-results/screenshots/${name}-${Date.now()}.png`,
      fullPage: true 
    });
  }

  /**
   * Wait for element to be visible
   */
  async waitForElement(locator: Locator, timeout: number = 10000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Wait for element to be hidden
   */
  async waitForElementToHide(locator: Locator, timeout: number = 10000): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  /**
   * Scroll element into view
   */
  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Get element text content
   */
  async getElementText(locator: Locator): Promise<string> {
    await this.waitForElement(locator);
    return await locator.textContent() || '';
  }

  /**
   * Check if element is visible
   */
  async isElementVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Refresh the page
   */
  async refresh(): Promise<void> {
    await this.page.reload();
    await this.waitForPageLoad();
  }

  /**
   * Go back in browser history
   */
  async goBack(): Promise<void> {
    await this.page.goBack();
    await this.waitForPageLoad();
  }

  /**
   * Go forward in browser history
   */
  async goForward(): Promise<void> {
    await this.page.goForward();
    await this.waitForPageLoad();
  }
}

