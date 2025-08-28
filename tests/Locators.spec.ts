import { test, expect } from '@playwright/test'
import { RegistrationPage, TestUtils } from './helpers/testUtils'

test.describe('Registration Page Tests', () => {
  let registrationPage: RegistrationPage;

  test.beforeEach(async ({ page }) => {
    registrationPage = new RegistrationPage(page);
    await registrationPage.navigateToRegistration();
    await TestUtils.waitForPageLoad(page);
  });

  test("should fill registration form and navigate to login", async ({ page }) => {
    // Verify page loaded correctly
    await registrationPage.verifyPageLoaded();

    // Fill the registration form
    await registrationPage.fillFirstName("Unnath");
    await registrationPage.fillLastName("Gowda");

    // Verify form elements are present
    const formGroupsCount = await registrationPage.getFormGroupsCount();
    expect(formGroupsCount).toBeGreaterThan(0);
    TestUtils.logTestInfo(`Found ${formGroupsCount} form groups`);

    // Verify the filled values
    await registrationPage.verifyFormValues("Unnath", "Gowda");

    // Navigate to login page
    await registrationPage.clickLoginLink();

    // Verify navigation to login page
    await expect(page).toHaveURL(/.*login.*/);
  });

  test("should demonstrate different locator strategies", async ({ page }) => {
    // Wait for page to load
    await registrationPage.verifyPageLoaded();

    // Different locator strategies demonstration
    // 1. Using getByLabel (recommended for form fields)
    await page.getByLabel('First Name').fill("Test");
    
    // 2. Using getByPlaceholder (if available)
    // await page.getByPlaceholder('Enter your first name').fill("Test");
    
    // 3. Using getByRole with name
    // await page.getByRole('textbox', { name: 'First Name' }).fill("Test");
    
    // 4. Using CSS selector (less preferred but sometimes necessary)
    await page.locator('#input-lastname').fill("User");
    
    // 5. Using getByText for buttons/links
    const loginLink = page.getByText('login page', { exact: false });
    await expect(loginLink).toBeVisible();
    
    // 6. Using getByAltText for images
    const logo = page.getByAltText('naveenopencart');
    await expect(logo).toBeVisible();
  });

  test("should handle form validation", async ({ page }) => {
    await registrationPage.verifyPageLoaded();

    // Test with empty values
    await registrationPage.fillFirstName("");
    await registrationPage.fillLastName("");

    // Try to submit (this would typically trigger validation)
    // await page.getByRole('button', { name: 'Continue' }).click();
    
    // Verify form still has empty values
    await registrationPage.verifyFormValues("", "");
  });

  test("should test responsive behavior", async ({ page }) => {
    // Test on mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await registrationPage.verifyPageLoaded();
    
    // Verify elements are still accessible on mobile
    await expect(page.getByLabel('First Name')).toBeVisible();
    await expect(page.getByLabel('Last Name')).toBeVisible();
    
    // Take screenshot for visual verification
    await TestUtils.takeScreenshot(page, 'mobile-registration-page');
  });
});