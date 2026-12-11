import { Page, Locator } from '@playwright/test';

export class ReservationPage {
    readonly page: Page;
    readonly firstnameInput: Locator;
    readonly lastnameInput: Locator;
    readonly phoneInput: Locator;
    readonly emailInput: Locator;
    readonly reserveButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.firstnameInput = page.getByRole('textbox', { name: 'Firstname' });
        this.lastnameInput = page.getByRole('textbox', { name: 'Lastname' });
        this.phoneInput = page.getByRole('textbox', { name: 'Phone' });
        this.emailInput = page.getByRole('textbox', { name: 'Email' });
        this.reserveButton = page.getByRole('button', { name: 'Reserve Now' });
    }
        async fillGuestDetails(firstname: string, lastname: string, phone: string, email: string): Promise<void> {
            await this.firstnameInput.fill(firstname);
            await this.lastnameInput.fill(lastname);
            await this.phoneInput.fill(phone);
            await this.emailInput.fill(email);
    }
}