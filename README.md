# WMSApp

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Authentication

After a successful password or social sign-in, the access token is stored in
browser storage and the app navigates to `/home`. The home route is
lazy-loaded and guarded; unauthenticated visitors are sent to `/login`. The
HTTP interceptor adds the stored token as a bearer token to outgoing requests.
Signing out clears the stored access token.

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

## Social sign-in setup

The login page supports Google, Facebook, Instagram, and Microsoft (Outlook)
authorization-code sign-in. Replace the placeholder IDs in
`src/app/core/config/social-auth.config.ts` with the corresponding provider
client/app IDs. Register these exact callback URLs in each provider's app
settings (replace the origin for production):

- `http://localhost:4200/auth/callback/google`
- `http://localhost:4200/auth/callback/facebook`
- `http://localhost:4200/auth/callback/instagram`
- `http://localhost:4200/auth/callback/outlook`

The frontend validates OAuth `state` and posts the returned authorization code
to `POST https://localhost:7130/api/auth/{provider}/callback`, where `{provider}`
is `google`, `facebook`, `instagram`, or `outlook`. The JSON request body is:

```json
{
  "code": "authorization-code-from-provider",
  "redirectUri": "http://localhost:4200/auth/callback/google"
}
```

Implement a matching backend endpoint for each provider. It must exchange the
code with that provider using the registered redirect URI, verify the provider
identity, create or find the local user, and return the existing `LoginResponse`
shape (`success`, `message`, and `data` containing the access/refresh tokens).
Keep OAuth client secrets and code exchange on the backend; do not put secrets
in Angular. Configure the backend's allowed redirect URIs and CORS as needed.
Instagram's current Instagram Login flow is intended for Instagram professional
accounts and may require an eligible account/app configuration. Outlook uses
Microsoft identity platform and the `User.Read` scope.

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
