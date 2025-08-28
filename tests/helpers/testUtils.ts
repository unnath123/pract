import { Page, expect } from '@playwright/test';

export class RegistrationPage {
  private page: Page;

  constructor(page: Page) {
    this.page = page; 
  }

  async navigateToRegistration() {
    await this.page.goto("https://naveenautomationlabs.com/opencart/index.php?route=account/register");
  }

  async fillFirstName(firstName: string) {
    await this.page.getByLabel('First Name').fill(firstName);
  }

  async fillLastName(lastName: string) {
    await this.page.getByLabel('Last Name').fill(lastName);
  }

  async clickLoginLink() {
    await this.page.getByRole('link', { name: /login/i }).click();
  }

  async verifyPageLoaded() {
    await expect(this.page.getByRole('heading', { name: 'Register Account' })).toBeVisible();
  }

  async verifyFormValues(firstName: string, lastName: string) {
    await expect(this.page.getByLabel('First Name')).toHaveValue(firstName);
    await expect(this.page.getByLabel('Last Name')).toHaveValue(lastName);
  }

  async getFormGroupsCount() {
    const formGroups = await this.page.locator(".form-group").all();
    return formGroups.length;
  }
}

export class TestUtils {
  static async waitForPageLoad(page: Page) {
    await page.waitForLoadState('networkidle');
  }

  /**
   * @deprecated Use FailureUtils.quickScreenshot() for better functionality
   */
  static async takeScreenshot(page: Page, name: string) {
    await page.screenshot({ path: `test-results/${name}.png` });
  }

  static async logTestInfo(message: string) {
    console.log(`[${new Date().toISOString()}] ${message}`);
  }

  /**
   * Enhanced screenshot with timestamp and better organization
   */
  static async takeEnhancedScreenshot(page: Page, name: string, fullPage: boolean = true) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${name}_${timestamp}.png`;
    
    await page.screenshot({ 
      path: `test-results/screenshots/${fileName}`,
      fullPage,
      animations: 'disabled'
    });
    
    console.log(`📸 Screenshot saved: ${fileName}`);
  }
}

