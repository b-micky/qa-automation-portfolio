import { HomePage } from '../pages/HomePage';
import { ReservationPage } from '../pages/ReservationPage';
import { test, expect } from '@playwright/test';
import { randomStay } from '../utils/dates';

let homePage: HomePage;
test.beforeEach(async ({ page }) => {
  homePage = new HomePage(page);
  await homePage.goto();
});

test('has title', async ({ page }) => {
    // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Restful-booker-platform demo/);
});

test('Header navigation: Admin link redirects user to admin page', async ({ page, isMobile }) => {
// Expect the Admin link the Header to bring the user to the admin page. Skip if mobile, Header collapses into hamburger menu on mobile
  test.skip(isMobile, 'Header is only available on desktop');
  await page.getByRole('link', { name: 'Admin',  exact: true }).click();
  await expect(page).toHaveURL('https://automationintesting.online/admin');
});

test('has Our Rooms heading', async ({ page }) => {
  // Expect "Our Rooms" heading.
  await expect(page.getByRole('heading', { name: 'Our Rooms' })).toBeVisible();
});

test('Contact Form has Name field', async () => {
  const contactSection = homePage.contactForm;
  const nameField = contactSection.getByTestId('ContactName');
  // Expect Contact Form has a "Name" field.
  await expect(nameField).toBeVisible();
  await expect(nameField).toBeEditable();
});

test('shows required-field errors on empty submit', async () => {
    const contactSection = homePage.contactForm;
  // Click Submit without inputting data into any fields.
  await contactSection.getByRole('button', { name: 'Submit' }).click();
  await expect(contactSection.getByText('Subject may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Phone may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Name may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Message may not be blank')).toBeVisible();
  await expect(contactSection.getByText('Email may not be blank')).toBeVisible();
});

test('booking happy path', async ({ page }, testInfo) => {
// Calculate a random future check in date at least 30 days in the future and set a check out date a set number of days (nights) later. Each worker gets its own 60-day band, starting 30 days ahead. The config sets worker count at 1 on CI, and for local runs depends on your CPU.
  const nights = 3;
  const firstBandStartDay = 30;
  const bandSizeDays = 60;
  const lastDayOffset = bandSizeDays - 1;
  const minDays = (firstBandStartDay + testInfo.parallelIndex * bandSizeDays);
  const maxDays = (minDays + lastDayOffset - nights);
  const { checkin, checkout } = randomStay(minDays, maxDays, nights);

//Select the check in and check out dates
  await homePage.enterDates(checkin, checkout);
  await expect(homePage.checkinInput).toHaveValue(checkin);
  await expect(homePage.checkoutInput).toHaveValue(checkout);

//Check availability for the selected dates then select whichever room is first available
  const roomsSection = homePage.roomsSection;
  await homePage.checkAvailability();
  await roomsSection.getByRole('link', { name: 'Book now' }).first().click();
  await expect(page).toHaveURL(/reservation/);
  const reservationPage = new ReservationPage(page);
  await reservationPage.reserveButton.click();
  await expect(reservationPage.firstnameInput).toBeVisible();
  await expect(reservationPage.lastnameInput).toBeVisible();
  await expect(reservationPage.phoneInput).toBeVisible();
  await expect(reservationPage.emailInput).toBeVisible();
  await reservationPage.fillGuestDetails('firstnameTest', 'lastnameTest', '555-555-5554', 'test@example.com');
  await reservationPage.reserveButton.click();
  await expect(page.getByRole('heading', { name: 'Booking Confirmed' })).toBeVisible();
});