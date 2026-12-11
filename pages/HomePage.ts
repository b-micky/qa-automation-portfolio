import { Page, Locator } from '@playwright/test';

export class HomePage {
      readonly page: Page;
      readonly contactForm: Locator;
      readonly bookingForm: Locator;
      readonly roomsSection: Locator;

  constructor(page: Page) {
    this.page = page;
    this.contactForm = page.locator('#contact');
    this.bookingForm = page.locator('#booking');
    this.roomsSection = page.locator('#rooms');
  }
    async goto(): Promise<void> {
    await this.page.goto('https://automationintesting.online/');
  }
}