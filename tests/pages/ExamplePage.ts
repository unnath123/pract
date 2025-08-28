import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Example Page Object Model - Template for creating new page objects
 * Replace 'Example' with your actual page name (e.g., LoginPage, HomePage, etc.)
 */
export class ExamplePage extends BasePage {
  // Page-specific properties
  private readonly pageUrl: string = 'https://example.com/page';
  private readonly pageTitle: string = 'Example Page Title';

  // Locators - Define all page elements here
  private readonly header: Locator;
  private readonly navigationMenu: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly submitButton: Locator;
  private readonly cancelButton: Locator;
  private readonly errorMessage: Locator;
  private readonly successMessage: Locator;
  private readonly loadingSpinner: Locator;
  private readonly dataTable: Locator;
  private readonly modal: Locator;
  private readonly closeModalButton: Locator;

  constructor(page: Page) {
    super(page, 'https://example.com/page', 'Example Page Title');
    
    // Initialize locators
    this.header = this.page.locator('[data-testid="page-header"]');
    this.navigationMenu = this.page.locator('.navigation-menu');
    this.searchInput = this.page.locator('input[placeholder="Search..."]');
    this.searchButton = this.page.locator('button[type="submit"]');
    this.submitButton = this.page.getByRole('button', { name: 'Submit' });
    this.cancelButton = this.page.getByRole('button', { name: 'Cancel' });
    this.errorMessage = this.page.locator('.error-message');
    this.successMessage = this.page.locator('.success-message');
    this.loadingSpinner = this.page.locator('.loading-spinner');
    this.dataTable = this.page.locator('table[data-testid="data-table"]');
    this.modal = this.page.locator('.modal');
    this.closeModalButton = this.page.locator('.modal .close-button');
  }

  // Page Actions - Methods that interact with page elements

  /**
   * Navigate to the example page
   */
  async navigateToPage(): Promise<void> {
    await this.navigate();
    await this.verifyPageIsLoaded();
  }

  /**
   * Verify the page is loaded correctly
   */
  async verifyPageIsLoaded(): Promise<void> {
    await expect(this.header).toBeVisible();
    await expect(this.page).toHaveTitle(this.pageTitle);
  }

  /**
   * Perform search operation
   */
  async searchFor(searchTerm: string): Promise<void> {
    await this.searchInput.fill(searchTerm);
    await this.searchButton.click();
    await this.waitForSearchResults();
  }

  /**
   * Wait for search results to load
   */
  async waitForSearchResults(): Promise<void> {
    // Wait for loading spinner to disappear
    await this.waitForElementToHide(this.loadingSpinner);
    // Ensure results are loaded
    await this.waitForElement(this.dataTable);
  }

  /**
   * Clear search input
   */
  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
  }

  /**
   * Submit form data
   */
  async submitForm(): Promise<void> {
    await this.submitButton.click();
    await this.waitForFormSubmission();
  }

  /**
   * Cancel form operation
   */
  async cancelForm(): Promise<void> {
    await this.cancelButton.click();
  }

  /**
   * Wait for form submission to complete
   */
  async waitForFormSubmission(): Promise<void> {
    // Wait for either success or error message
    await Promise.race([
      this.successMessage.waitFor({ state: 'visible' }),
      this.errorMessage.waitFor({ state: 'visible' })
    ]);
  }

  /**
   * Open modal dialog
   */
  async openModal(): Promise<void> {
    // Implement logic to open modal (e.g., click a button)
    await this.waitForElement(this.modal);
  }

  /**
   * Close modal dialog
   */
  async closeModal(): Promise<void> {
    await this.closeModalButton.click();
    await this.waitForElementToHide(this.modal);
  }

  // Getters - Methods that retrieve information from the page

  /**
   * Get search input value
   */
  async getSearchValue(): Promise<string> {
    return await this.searchInput.inputValue();
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    await this.waitForElement(this.errorMessage);
    return await this.getElementText(this.errorMessage);
  }

  /**
   * Get success message text
   */
  async getSuccessMessage(): Promise<string> {
    await this.waitForElement(this.successMessage);
    return await this.getElementText(this.successMessage);
  }

  /**
   * Get table row count
   */
  async getTableRowCount(): Promise<number> {
    await this.waitForElement(this.dataTable);
    const rows = await this.dataTable.locator('tbody tr').all();
    return rows.length;
  }

  /**
   * Get table data for specific row
   */
  async getTableRowData(rowIndex: number): Promise<string[]> {
    await this.waitForElement(this.dataTable);
    const row = this.dataTable.locator('tbody tr').nth(rowIndex);
    const cells = await row.locator('td').all();
    
    const rowData: string[] = [];
    for (const cell of cells) {
      rowData.push(await cell.textContent() || '');
    }
    
    return rowData;
  }

  // Verification Methods - Assert page states and element properties

  /**
   * Verify search input is visible and enabled
   */
  async verifySearchInputIsReady(): Promise<void> {
    await expect(this.searchInput).toBeVisible();
    await expect(this.searchInput).toBeEnabled();
  }

  /**
   * Verify submit button is enabled
   */
  async verifySubmitButtonIsEnabled(): Promise<void> {
    await expect(this.submitButton).toBeEnabled();
  }

  /**
   * Verify submit button is disabled
   */
  async verifySubmitButtonIsDisabled(): Promise<void> {
    await expect(this.submitButton).toBeDisabled();
  }

  /**
   * Verify error message is displayed
   */
  async verifyErrorMessageIsDisplayed(expectedMessage?: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    if (expectedMessage) {
      await expect(this.errorMessage).toHaveText(expectedMessage);
    }
  }

  /**
   * Verify success message is displayed
   */
  async verifySuccessMessageIsDisplayed(expectedMessage?: string): Promise<void> {
    await expect(this.successMessage).toBeVisible();
    if (expectedMessage) {
      await expect(this.successMessage).toHaveText(expectedMessage);
    }
  }

  /**
   * Verify modal is open
   */
  async verifyModalIsOpen(): Promise<void> {
    await expect(this.modal).toBeVisible();
  }

  /**
   * Verify modal is closed
   */
  async verifyModalIsClosed(): Promise<void> {
    await expect(this.modal).not.toBeVisible();
  }

  /**
   * Verify table has data
   */
  async verifyTableHasData(): Promise<void> {
    await expect(this.dataTable).toBeVisible();
    const rowCount = await this.getTableRowCount();
    expect(rowCount).toBeGreaterThan(0);
  }

  /**
   * Verify table is empty
   */
  async verifyTableIsEmpty(): Promise<void> {
    await expect(this.dataTable).toBeVisible();
    const rowCount = await this.getTableRowCount();
    expect(rowCount).toBe(0);
  }
}

