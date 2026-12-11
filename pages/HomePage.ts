import { Page, Locator } from '@playwright/test';

export class HomePage {
      readonly page: Page;
      readonly contactForm: Locator;
      readonly bookingForm: Locator;
      readonly roomsSection: Locator;
      readonly checkinInput: Locator;
      readonly checkoutInput: Locator;
      readonly checkAvailabilityButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.contactForm = page.locator('#contact');
    this.bookingForm = page.locator('#booking');
    this.roomsSection = page.locator('#rooms');
    this.checkinInput = this.bookingForm.locator('.col-md-6').filter({hasText: 'Check In'}).getByRole('textbox');
    this.checkoutInput = this.bookingForm.locator('.col-md-6').filter({hasText: 'Check Out'}).getByRole('textbox');
    this.checkAvailabilityButton = this.bookingForm.getByRole('button', { name: 'Check Availability' })
  }
    async enterDates(checkin: string, checkout: string): Promise<void> {
        await this.checkinInput.fill(checkin);
        await this.checkinInput.press('Escape');
        await this.checkoutInput.fill(checkout);
        await this.checkoutInput.press('Escape');
  }
    async checkAvailability(): Promise<void> {
        const responsePromise = this.page.waitForResponse(response =>
        response.url().includes('/ui-api/room') && response.status() === 200
    );
        await this.checkAvailabilityButton.click();
        await responsePromise;
  }
    async goto(): Promise<void> {
    await this.page.goto('https://automationintesting.online/');
  }
}