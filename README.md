# QA Automation Portfolio

A personal portfolio project including a suite of UI and API tests using Playwright and Postman, with Restful Booker as the target.

[![Tests](https://github.com/b-micky/qa-automation-portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/b-micky/qa-automation-portfolio/actions/workflows/tests.yml)

## Tech stack
- TypeScript: Used to write tests.
- Node (v26.15.0 locally, latest LTS in CI): Runs the test code; npm (bundled) installs dependencies.
- Playwright v1.65.2: Used to run UI tests.
- Postman CLI v1.97.2: Used to run API tests. Newman is not used. The collection is in Postman's v3 YAML format, Newman reads only v2.1 JSON.
- GitHub Actions: Used to automatically run the tests on fresh machines.
- Browsers: desktop Chrome (chromium), desktop Firefox (firefox), desktop Safari (webkit), and mobile Chrome (chromium with mobile viewport).

## What is tested
UI tests:
- Landing page: Has a title (runs in all four browser projects)
- Landing page: "Our Rooms" heading exists (runs in all four browser projects)
- Landing page: Admin Header link navigates user to Admin page (skipped for mobile browser because the header collapses into a hamburger menu)
- Contact Form: Has a Name field (runs in all four browser projects)
- Contact Form: Errors are displayed if user submits without required fields (runs in all four browser projects)
- Booking Form: Happy path booking (selects dates, selects first available room, completes a booking) (runs in all four browser projects)


API tests:
- Auth: Token creation and authentication
- Bookings: Get bookings API is available
- Bookings: Booking lifecycle happy path
- Bookings/Auth: Negative cases, including missing token and bad data
  - See API quirks below
- Bookings: Cleans up test bookings

## What is not covered
UI:
- Selecting dates that have already been booked
- Bad input on the Booking Form
- A successful Contact Form submission
- Navigation links in the Footer
- Header links other than Admin, and header navigation on mobile

API:
- PATCH
- filtering the booking list
- /ping
- response time

CI:
- One runner (Ubuntu)
- no schedule

## How to run

1. Install Node from nodejs.org
2. Clone the repo

```
git clone https://github.com/b-micky/qa-automation-portfolio
```

3. Navigate to the folder created by the clone
```
cd qa-automation-portfolio
```
4. Install the packages
```
npm ci
```
5. Install the browser engines Playwright uses
```
npx playwright install --with-deps
```
6. Run the UI tests in all four browser projects (the Admin link test is skipped on mobile)
```
npx playwright test
```
7. Run the API tests
```
npm run test:api
```
The tests call live public sites, so they need an internet connection every time they run, not just during setup.

## CI

- The suite runs on each push and each pull-request
- The playwright job runs the UI tests
- The api job runs the API tests
- The UI test report is uploaded as an artifact labeled "playwright-report" to GitHub Actions, kept for 30 days
- The API test report is printed in the log: 14 requests, 26 assertions
- Note: A run that passes only after a retry is a "flaky" test and deserves further investigation. CI retries failed tests twice, and the first run had one flaky Firefox booking test that passed on retry.

## Bugs and quirks found

API quirks:
- DELETE /booking/{id} returns 201 Created (documented as 201, but unconventional).
  - Expected (my view): When a booking has been successfully deleted, DELETE /booking/{id} should return 200 Successful
  - Actual: 201 Created is returned

- POST /auth with bad credentials returns 200 with {"reason":"Bad credentials"} (docs are silent).
  - Expected (my view): When creating a token with bad credentials (invalid username or password), 401 Unauthorized is returned with {"reason":"Bad credentials"}
  - Actual: 200 is returned with {"reason":"Bad credentials"}, this is confusing as 200 typically indicates a success

- PUT /booking/{id} with no token, or an invalid token, returns 403 Forbidden with a plain-text body (docs are silent).
  - Expected (my view): Updating a booking with no token, or an invalid token, returns 401 Unauthorized (because the user cannot be identified)
  - Actual: 403 Forbidden is returned, which indicates that the user can be identified but doesn't have permission

- POST /booking with a missing firstname returns 500 Internal Server Error as plain text (docs are silent).
  - Expected (my view): Create with a missing firstname returns 422 Unprocessable Content, because the server understands the request (valid JSON) but the required firstname is missing.
  - Actual: 500 Internal Server Error is returned which incorrectly indicates an internal error

- POST /booking with totalprice: "expensive" returns 200 and stores totalprice: null (contradicts the docs: Booking - CreateBooking shows totalprice with type Number).
  - Expected (my view): Create with a string for totalprice returns 422 Unprocessable Content, because the server understands the request (valid JSON) but totalprice was sent with the wrong data type (it should be a number). The booking is not created.
  - Actual: 200 is returned, the booking is created and stores totalprice:null.

- GET /booking/{id} returns a non-JSON body unless the request also sends accept: application/json (contradicts the docs: Booking - GetBooking shows Default value: application/json)
  - Expected (per docs): GET /booking/{id} should always return a JSON body to be consistent with documentation
  - Actual: If accept:application/json is not included in the request, non-JSON body is returned


UI site findings:
- Booking an already-booked date makes the server return 409 (no UI docs found).
  - Expected (my view): If the user books an already-booked date, a friendly error should be returned clearly indicating the issue so they can correct it.
  - Actual: 409 is returned and the page crashes with "This page couldn't load".

- Unclear phone requirements when submitting a missing or malformed phone number (ex: 5555555554 vs 555-555-5554) (no UI docs found).
  - Expected (standard web practice): Phone number requirements are clear. If specific formatting is required, it should be stated. The offending field is clearly named.
  - Actual: The error message "size must be between 11 and 21" is an unclear error message and does not specify that "Phone" is the offending field.

- The date fields aren't linked to their labels, so getByLabel doesn't work for them (no UI docs found).
  - Expected (standard web practice): Date fields are linked to their labels so getByLabel works
  - Actual: Date fields are not linked to their labels and getByLabel does not work

- Intermittent failures: When running five copies of the booking test in parallel I experienced intermittent 409 errors. Cause is unconfirmed. This is only an observation, not a diagnosis. A serial run (--workers=1) passed five times. One Firefox booking test failed on its first attempt in CI run #1 and passed on retry, with the heading not found.

## Limitations

- The suite uses a shared public site and creates real bookings. Requests made by other users can't be controlled.
- Failures in the UI suite are retried on CI only, up to 2 retries, and a successful retry may hide an intermittent defect.
- The Postman request order must be preserved to ensure data is created before making the requests that depend on that data.