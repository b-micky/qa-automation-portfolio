import { HomePage } from '../pages/HomePage';
import { test, expect } from '@playwright/test';

    //Function for creating date strings that the date picker accepts
function formatDate(date: Date): string {
const day = String(date.getDate()).padStart(2, '0');
const month = String(date.getMonth() + 1).padStart(2, '0');
const year = date.getFullYear();
return `${day}/${month}/${year}`;
}

let homePage: HomePage;
test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.goto();
});

test('has title', async ({ page }) => {
    // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Restful-booker-platform demo/);
});

test('has Our Rooms heading', async ({ page }) => {
  // Expect "Our Rooms" heading.
  await expect(page.getByRole('heading', { name: 'Our Rooms' })).toBeVisible();
});

test('Contact Form has Name field', async ({ page }) => {
    const contactSection = homePage.contactForm;
    const nameField = contactSection.getByTestId('ContactName');
  // Expect Contact Form has a "Name" field.
  await expect(nameField).toBeVisible();
  await expect(nameField).toBeEditable();
});

test('shows required-field errors on empty submit', async ({ page }) => {
    const contactSection = homePage.contactForm;
  // Click Submit without inputting data into any fields.
  await contactSection.getByRole('button', { name: 'Submit' }).click();
  await expect(contactSection.getByText('Subject may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Phone may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Name may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Message may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Email may not be blank')).toBeVisible();
});

test('booking happy path', async ({ page }) => {
// Calculate a random future check in date between 30 and 700 days in the future, then a check out date 3 days later
    const daysAhead = Math.floor(Math.random() * (700 - 30 + 1)) + 30;
    const checkinDate = new Date();
    checkinDate.setDate(checkinDate.getDate() + daysAhead);
    const checkoutDate = new Date(checkinDate);
    checkoutDate.setDate(checkoutDate.getDate() + 3);
    const checkinText = formatDate(checkinDate);
    const checkoutText = formatDate(checkoutDate);
    console.log(checkinText, checkoutText);

//Select the check in and check out dates
    const bookingSection = page.locator('#booking');
    const checkinInput = bookingSection.locator('.col-md-6').filter({hasText: 'Check In'}).getByRole('textbox');
    const checkoutInput = bookingSection.locator('.col-md-6').filter({hasText: 'Check Out'}).getByRole('textbox');
    await checkinInput.fill(checkinText);
    await checkinInput.press('Escape');
    await expect(checkinInput).toHaveValue(checkinText);
    await checkoutInput.fill(checkoutText);
    await checkoutInput.press('Escape');
    await expect(checkoutInput).toHaveValue(checkoutText);

//Check availability for the selected dates then select whichever room is first available
  const roomsSection = page.locator('#rooms');
  const responsePromise = page.waitForResponse(response =>
  response.url().includes('/ui-api/room') && response.status() === 200
    );
  await bookingSection.getByRole('button', { name: 'Check Availability' }).click();
  await responsePromise;
  await roomsSection.getByRole('link', { name: 'Book now' }).first().click();
  await expect(page).toHaveURL(/reservation/);
  await page.getByRole('button', { name: 'Reserve Now' }).click();
  const firstnameInput = page.getByRole('textbox', { name: 'Firstname' })
  const lastnameInput = page.getByRole('textbox', { name: 'Lastname' })
  const phoneInput = page.getByRole('textbox', { name: 'Phone' })
  const emailInput = page.getByRole('textbox', { name: 'Email' })
  await expect(firstnameInput).toBeVisible();
  await expect(lastnameInput).toBeVisible();
  await expect(phoneInput).toBeVisible();
  await expect(emailInput).toBeVisible();
  await firstnameInput.fill('firstnameTest');
  await lastnameInput.fill('lastnameTest');
  await phoneInput.fill('555-555-5554');
  await emailInput.fill('test@example.com');
  await page.getByRole('button', { name: 'Reserve Now' }).click();
  await expect(page.getByRole('heading', { name: 'Booking Confirmed' })).toBeVisible();
});