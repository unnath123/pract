import { test, expect } from '@playwright/test';
import { ExamplePage } from './pages/ExamplePage';

/**
 * Example test file demonstrating how to use the Page Object Model
 * Replace 'Example' with your actual page/feature name
 */
test.describe('Example Page Tests', () => {
  let examplePage: ExamplePage;

  test.beforeEach(async ({ page }) => {
    // Initialize page object
    examplePage = new ExamplePage(page);
    
    // Navigate to the page before each test
    await examplePage.navigateToPage();
  });

  test('should load page correctly', async () => {
    // Verify page is loaded
    await examplePage.verifyPageIsLoaded();
    
    // Verify search input is ready
    await examplePage.verifySearchInputIsReady();
  });

  test('should perform search operation', async () => {
    // Arrange
    const searchTerm = 'test search';
    
    // Act
    await examplePage.searchFor(searchTerm);
    
    // Assert
    const searchValue = await examplePage.getSearchValue();
    expect(searchValue).toBe(searchTerm);
    
    // Verify table has data (assuming search returns results)
    await examplePage.verifyTableHasData();
  });

  test('should clear search input', async () => {
    // Arrange
    await examplePage.searchFor('initial search');
    
    // Act
    await examplePage.clearSearch();
    
    // Assert
    const searchValue = await examplePage.getSearchValue();
    expect(searchValue).toBe('');
  });

  test('should handle form submission', async () => {
    // Arrange - verify submit button is initially enabled
    await examplePage.verifySubmitButtonIsEnabled();
    
    // Act
    await examplePage.submitForm();
    
    // Assert - check for success or error message
    // This will depend on your actual implementation
    try {
      await examplePage.verifySuccessMessageIsDisplayed();
    } catch {
      // If success message not found, check for error message
      await examplePage.verifyErrorMessageIsDisplayed();
    }
  });

  test('should handle modal operations', async () => {
    // Act
    await examplePage.openModal();
    
    // Assert
    await examplePage.verifyModalIsOpen();
    
    // Act
    await examplePage.closeModal();
    
    // Assert
    await examplePage.verifyModalIsClosed();
  });

  test('should get table data', async () => {
    // Arrange - ensure table has data
    await examplePage.searchFor('test');
    await examplePage.verifyTableHasData();
    
    // Act
    const rowCount = await examplePage.getTableRowCount();
    const firstRowData = await examplePage.getTableRowData(0);
    
    // Assert
    expect(rowCount).toBeGreaterThan(0);
    expect(firstRowData.length).toBeGreaterThan(0);
  });

  test('should take screenshot on failure', async () => {
    // This test demonstrates how to take screenshots
    await examplePage.takeScreenshot('example-page-state');
    
    // Your test logic here...
    await examplePage.verifyPageIsLoaded();
  });
});

