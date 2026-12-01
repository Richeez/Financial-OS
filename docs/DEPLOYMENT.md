# Deployment

## 1. Overview

Financial OS is a Next.js application designed to support deployment on modern hosting platforms, including Vercel.

This document describes the deployment process, production configuration, build requirements, environment variables, and post-deployment verification.

The current application uses IndexedDB for local financial data storage. It does not currently require a cloud database or banking API to operate.

## 2. Deployment Objectives

The deployment process should ensure that:

- The application builds successfully.
- Production configuration is correct.
- Static assets are served correctly.
- PWA functionality works in production.
- The application is accessible over HTTPS.
- Offline functionality works as expected.
- Client-side financial data remains available in the user's browser.
- Future server-side integrations can be introduced safely.

## 3. Technology Requirements

The application uses the following technologies:

| Technology      | Purpose                       |
| --------------- | ----------------------------- |
| Next.js 16.4.6  | Application framework         |
| React 19.3      | UI rendering                  |
| TypeScript      | Static type checking          |
| Tailwind CSS v4 | Styling                       |
| shadcn/ui       | UI components                 |
| Dexie.js        | IndexedDB database management |
| Zod             | Data validation               |
| Vercel          | Recommended hosting platform  |

The deployment environment must support the Next.js version and Node.js requirements specified by the project's dependencies.

## 4. Deployment Architecture

The current production architecture is:

```text
User Browser
     |
     v
Vercel Hosting
     |
     v
Next.js Application
     |
     v
Client-side Financial Services
     |
     v
IndexedDB
```

Financial records are stored locally in the user's browser.

Deploying a new version of the application does not automatically transfer local IndexedDB records to a server.

## 5. Repository Preparation

Before deployment, ensure that the project is committed to a Git repository.

Recommended checks:

```bash
git status
```

Review outstanding changes and ensure that only intended files are committed.

Run the project's available checks:

```bash
yarn lint
yarn build
```

If the project defines a separate type-checking script, run it as well:

```bash
yarn typecheck
```

The exact scripts depend on the project's `package.json`.

Do not deploy while unresolved build errors or critical TypeScript errors remain.

## 6. Vercel Deployment

### 6.1 Create a Vercel Project

1. Open [Vercel](https://vercel.com/).
2. Sign in.
3. Select the option to add a new project.
4. Import the Financial OS Git repository.
5. Select the appropriate repository.
6. Configure the project.
7. Deploy.

### 6.2 Framework Configuration

Vercel should detect Next.js automatically.

Recommended configuration:

| Setting          | Value                            |
| ---------------- | -------------------------------- |
| Framework Preset | Next.js                          |
| Root Directory   | Project root                     |
| Build Command    | `yarn build` or detected default |
| Output Directory | Next.js default                  |
| Install Command  | `yarn install`                   |

Do not override the default output directory unless the project has a specific custom build configuration.

### 6.3 Root Directory

If the Next.js application is located at the repository root, leave the root directory set to:

```text
./
```

If the application is inside a monorepo subdirectory, configure Vercel to use that directory.

## 7. Build Configuration

The production build should use the Next.js build process.

```bash
yarn build
```

A successful build confirms that Next.js can compile the application.

The production deployment should not depend on development-only configuration.

### 7.1 TypeScript

Ensure that:

- Components have valid prop types.
- Database models are correctly typed.
- Finance calculations use consistent types.
- Client and server modules are not mixed incorrectly.
- Browser-only APIs are accessed only in client-side execution contexts.

### 7.2 Environment Variables

The current local-first application may not require environment variables for its core functionality.

Future integrations may introduce server-side configuration.

Example:

```env
BANKING_PROVIDER=
BANKING_API_SECRET=
BANKING_WEBHOOK_SECRET=
```

These are illustrative future variables, not required production settings for the current application.

Never expose private credentials through variables prefixed with:

```text
NEXT_PUBLIC_
```

Only variables intentionally designed for browser exposure should use that prefix.

## 8. Vercel Configuration

A standard Next.js application generally does not require a custom `vercel.json` file.

Vercel automatically detects and configures common Next.js deployment settings.

Introduce `vercel.json` only when a specific deployment requirement cannot be handled through the Vercel project settings or standard Next.js configuration.

Avoid adding unnecessary configuration files.

## 9. PWA Production Requirements

Financial OS includes Progressive Web App functionality.

Production deployment should verify:

- The web app manifest is accessible.
- Application icons load correctly.
- The service worker registers successfully.
- HTTPS is enabled.
- Offline fallback works.
- Cached assets are served correctly.
- Application updates are handled properly.

### 9.1 Manifest

The application manifest is defined in:

```text
src/app/manifest.ts
```

Verify that the generated manifest is accessible at:

```text
/manifest.webmanifest
```

Check that:

- The application name is correct.
- The short name is correct.
- The start URL is valid.
- The display mode is appropriate.
- The theme color is configured.
- Icon paths are correct.
- Icon dimensions and formats are valid.

### 9.2 Service Worker

The service worker is located at:

```text
public/sw.js
```

The registration component is located at:

```text
src/components/pwa/ServiceWorkerRegistration.tsx
```

Verify that the service worker:

- Registers without errors.
- Uses the intended scope.
- Caches the correct assets.
- Handles offline requests.
- Supports application updates.
- Does not serve stale application files indefinitely.

### 9.3 Offline Fallback

The offline fallback page is located at:

```text
public/offline.html
```

Verify that it is available when the browser cannot reach the network.

The offline fallback should communicate the application's offline state without implying that unavailable server functionality is working.

## 10. IndexedDB and Production Data

Financial OS stores financial records in IndexedDB.

This has important deployment implications.

### 10.1 Local Data Persistence

Financial records belong to the browser's local storage environment.

They are not automatically:

- Uploaded to Vercel.
- Shared between browsers.
- Shared between devices.
- Restored after clearing browser data.
- Synchronized between user sessions on different devices.

### 10.2 Deployment Updates

Deploying a new application version should not require deleting existing IndexedDB data.

Database schema changes must use Dexie migrations.

For example:

```ts
this.version(1).stores({
  transactions: "++id, type, category, date, createdAt",
  budgets: "++id, month",
  goals: "++id, type, name, createdAt",
  settings: "++id",
});
```

If the schema changes, introduce a new version rather than modifying the existing migration.

Existing financial records should remain accessible after the migration.

### 10.3 Browser Storage Limitations

IndexedDB is subject to browser storage policies.

Users may lose access to locally stored financial records if browser data is cleared or storage becomes unavailable.

A reliable backup and restore feature should be considered before treating the application as the sole record of important financial information.

## 11. Custom Domain Configuration

A custom domain can be connected through Vercel project settings.

General process:

1. Open the Financial OS project in Vercel.
2. Navigate to project settings.
3. Open the Domains section.
4. Add the desired domain.
5. Configure the DNS records provided by Vercel.
6. Wait for domain verification.
7. Confirm HTTPS is active.

The application should use its canonical production domain when generating absolute URLs.

## 12. Deployment Environments

It is useful to maintain separate environments.

### Development

Used for:

- Local development.
- Feature implementation.
- Database changes.
- UI testing.
- Debugging.

### Preview

Used for:

- Reviewing pull requests.
- Testing new features.
- Verifying production builds.
- Testing deployment-specific behavior.

### Production

Used for:

- The live Financial OS application.
- Stable application releases.
- Real financial records entered by users.

Do not use production financial data for routine development testing.

## 13. Deployment Workflow

A recommended workflow:

```text
Local Development
       |
       v
Run Lint and Type Checks
       |
       v
Run Production Build
       |
       v
Commit Changes
       |
       v
Push to GitHub
       |
       v
Vercel Preview Deployment
       |
       v
Review and Test
       |
       v
Merge to Production Branch
       |
       v
Vercel Production Deployment
       |
       v
Post-deployment Verification
```

The production branch should be configured in Vercel according to the repository's branching strategy.

## 14. Post-deployment Verification

After deployment, verify the following.

### 14.1 Application

- [ ] Homepage loads.
- [ ] Navigation works.
- [ ] Dashboard renders correctly.
- [ ] Transactions page works.
- [ ] Budget page works.
- [ ] Goals page works.
- [ ] Settings page works.
- [ ] Responsive layouts work.
- [ ] No unexpected browser console errors.

### 14.2 Financial Functionality

- [ ] Income transactions can be recorded.
- [ ] Expense transactions can be recorded.
- [ ] Transactions can be edited.
- [ ] Transactions can be deleted.
- [ ] Budget calculations are correct.
- [ ] Goal progress is correct.
- [ ] Dashboard calculations are correct.
- [ ] Currency formatting is correct.

### 14.3 Database

- [ ] IndexedDB initializes successfully.
- [ ] Transactions persist after refreshing.
- [ ] Budgets persist after refreshing.
- [ ] Goals persist after refreshing.
- [ ] Settings persist after refreshing.
- [ ] Existing records remain accessible after application updates.

### 14.4 PWA

- [ ] Manifest loads.
- [ ] Icons load.
- [ ] Service worker registers.
- [ ] Application can be installed where supported.
- [ ] Offline fallback works.
- [ ] Cached resources work.
- [ ] Service worker updates correctly.

## 15. Performance Optimization

Production performance should be monitored and improved over time.

Recommended practices:

- Use Next.js production optimizations.
- Avoid unnecessary client-side rendering.
- Keep components focused.
- Avoid unnecessary database queries.
- Use Dexie reactive hooks efficiently.
- Optimize images and static assets.
- Lazy-load non-critical components where appropriate.
- Avoid large unnecessary dependencies.
- Monitor bundle size.
- Test performance on mobile devices.

## 16. Security Considerations

Deployment must preserve the application's security requirements.

Important practices:

- Use HTTPS.
- Keep dependencies updated.
- Review security headers.
- Configure an appropriate Content Security Policy.
- Avoid exposing secrets.
- Validate user input.
- Avoid logging sensitive financial information.
- Keep service worker caching rules appropriate for sensitive data.
- Test production error handling.

Because the application currently stores financial information locally, browser security and device security remain important.

## 17. Monitoring and Error Reporting

Production monitoring should help identify:

- Application crashes.
- Failed builds.
- Runtime errors.
- Failed service worker registration.
- Database initialization problems.
- Unexpected navigation errors.
- Performance issues.

Vercel deployment logs should be reviewed when a deployment fails.

A future error-monitoring integration may provide additional insight into production issues.

Do not send sensitive financial records, credentials, or account identifiers to monitoring services.

## 18. Rollback Strategy

If a production deployment introduces a critical issue:

1. Identify the affected deployment.
2. Review the deployment logs.
3. Determine whether the issue affects application functionality or data access.
4. Roll back to a known stable deployment where appropriate.
5. Verify application availability.
6. Investigate the underlying issue.
7. Prepare and test a correction before redeploying.

A deployment rollback does not automatically reverse IndexedDB migrations or restore browser data.

Database migration compatibility must therefore be considered separately from application deployment rollback.

## 19. Common Deployment Problems

### 19.1 Build Failure

Possible causes:

- TypeScript errors.
- Missing dependencies.
- Incorrect imports.
- Invalid configuration.
- Server/client component incompatibilities.
- Environment variable problems.

Recommended action:

```bash
yarn build
```

Reproduce the production build locally before changing deployment configuration.

### 19.2 Missing Static Assets

Check:

- File paths.
- Filename capitalization.
- Public directory structure.
- Import paths.
- Asset references in the manifest.

Remember that production environments may treat file paths as case-sensitive.

### 19.3 Service Worker Not Updating

Possible causes:

- Old cached assets.
- Incorrect cache version.
- Registration problems.
- Incorrect service worker scope.
- Browser cache behavior.

Verify the service worker lifecycle using browser developer tools.

### 19.4 IndexedDB Initialization Failure

Check:

- Database initialization.
- Dexie schema definitions.
- Migration compatibility.
- Browser support.
- Browser storage availability.

Avoid deleting the database as a routine troubleshooting step because it may contain important financial records.

### 19.5 PWA Installation Problems

Check:

- Manifest validity.
- Icon formats and dimensions.
- HTTPS.
- Service worker registration.
- Browser installation requirements.

## 20. Backup and Recovery

Because financial data is currently stored locally, backup functionality is important.

A future backup feature should support:

- Exporting financial records.
- Downloading a backup file.
- Restoring a previous backup.
- Validating imported backup data.
- Handling duplicate records.
- Confirming successful restoration.

Backups should be treated as sensitive financial information.

Deployment providers should not be assumed to back up users' browser IndexedDB records.

## 21. Future Deployment Architecture

If cloud synchronization and banking integration are introduced, the deployment architecture may evolve into:

```text
Browser / PWA
      |
      v
Next.js Application
      |
      v
Next.js API / Backend
      |
      +------> Cloud Database
      |
      +------> Banking Provider
      |
      +------> Authentication Service
```

This architecture is proposed future work.

It will require additional security, authorization, synchronization, and infrastructure decisions.

## 22. Deployment Checklist

### Before Deployment

- [ ] Code changes reviewed.
- [ ] Dependencies installed.
- [ ] Lint checks pass.
- [ ] Type checks pass where configured.
- [ ] Production build succeeds.
- [ ] Database migrations reviewed.
- [ ] Environment variables verified.
- [ ] No secrets committed.

### During Deployment

- [ ] Correct Git repository selected.
- [ ] Correct production branch configured.
- [ ] Framework detected correctly.
- [ ] Build succeeds.
- [ ] Deployment completes.
- [ ] Domain configuration is valid.

### After Deployment

- [ ] Application loads.
- [ ] Core features work.
- [ ] Financial calculations are correct.
- [ ] IndexedDB persists records.
- [ ] PWA functionality works.
- [ ] Offline behavior is verified.
- [ ] Browser console is checked.
- [ ] Production deployment is monitored.

## 23. Conclusion

Financial OS can be deployed as a Next.js application using Vercel without requiring a separate backend for its current local-first functionality.

The most important deployment considerations are successful production builds, correct PWA configuration, IndexedDB persistence, and protection of locally stored financial data.

Future cloud and banking capabilities will require additional backend infrastructure and security controls.
