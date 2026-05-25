# Library Manager App

A full-featured web application for managing a personal library of books and authors. Built with the **Angular 19**, **Node.js/Express**, and **PostgreSQL** stack.

## Key Features

- **Multi-user Mode**: Each user sees and manages only their own private collection of books and authors.
- **Security (JWT)**: Authentication powered by JSON Web Tokens. Passwords are securely hashed using **bcrypt**.
- **Triple-Layer Validation**: Data validation is enforced at the Frontend, Backend, and Database levels (Check Constraints). Registration is restricted to `@gmail.com` domains only.
- **PDF Export**: Generate library reports with full Cyrillic support (Ukrainian/Russian) thanks to the integrated **Roboto** font.
- **Smart Error Handling**: User-friendly error messages (e.g., "An author with this name already exists in your list") instead of cryptic system errors.

---

## Tech Stack

- **Frontend**: Angular 19 (Standalone Components, SCSS, RxJS)
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Libraries**: jsPDF, jspdf-autotable, bcryptjs, jsonwebtoken, cors, dotenv

---

## Getting Started

### Database Setup (PostgreSQL)
1. Create a new database (e.g., `library_db`).
2. Run the SQL queries from the `backend/db.sql` file.
   > **Note**: The script will automatically create tables and add a test user: `sydorenko@gmail.com` with password `123456`.

### Backend Configuration
1. Navigate to the server folder: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file and provide your connection details:
   ```env
   DB_USER=postgres
   DB_HOST=localhost
   DB_NAME=library_db
   DB_PASSWORD=your_password
   DB_PORT=5432
   JWT_SECRET=supersecret
Start the server: node server.js (Running on http://localhost:3000)

### Frontend Configuration
Navigate to the client folder: cd frontend
Install dependencies: npm install
Start Angular: ng serve
Open your browser at: http://localhost:4200

### Project Structure
/backend/server.js — Main API file with centralized DB error handling.
/backend/db.sql — Database schema and seed data.
/frontend/src/app/components/library — Core book management and export logic.
/frontend/src/app/shared/fonts.ts — Roboto font in Base64 format for PDF Cyrillic support.
/frontend/src/app/services/data.ts — Service for API communication and JWT token handling.

# LibraryUi

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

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
