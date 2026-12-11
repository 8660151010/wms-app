# WMSApp

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Authentication

After a successful password sign-in, the access token is stored in browser
storage and the app navigates to `/home`. The Home route is guarded;
unauthenticated visitors are sent to `/login`. Settings is available at
`/home/settings` from the expandable Profile navigation item. The HTTP
interceptor adds the stored token as a bearer token to outgoing requests.
Signing out clears the stored access token.

## Loyalty foundation

The authenticated Loyalty & Rewards area includes customer and loyalty-program
management at `/home/loyalty-rewards/customers` and
`/home/loyalty-rewards/programs`. It uses the configured API base URL and the
existing bearer-token interceptor. The API requires an Admin JWT role; the
backend remains authoritative for authorization and uniqueness validation.
Customer search uses the backend page parameters, while the provided response
contract does not include total-count metadata.

The configured development API URL is `https://localhost:7130/api`. Update
`src/environments/environment.development.ts` if `WMS.Api` uses another port.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
