# StudentOS — Student Registration & Management App

A responsive React application for registering and managing student records. Built with React, Vite and browser Local Storage.

## Features

- Dashboard with student, yearly registration and department statistics
- Add, view, search, edit and delete student records
- Form validation for required fields, email, 10-digit phone number and unique roll number
- Department filter
- Export student records to CSV
- Browser Local Storage persistence
- Responsive dark-luxury interface

## Requirements

Install **Node.js (LTS)** and **Visual Studio Code**.

Check Node.js and npm in Terminal:

```bash
node -v
npm -v
```

## Run the project

1. Extract the ZIP file.
2. Open the `student-management` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local address shown in Terminal (usually `http://localhost:5173`).

To create a production build:

```bash
npm run build
```

## How Local Storage works

The app saves the student array in your browser under the key `studentos_students_v1`. The data remains available after refreshing or reopening the same browser on the same device.

**Important:** Local Storage is browser/device-specific. It is not a shared online database. Clearing browser site data may remove the saved records. This project does not include login, cloud sync or a backend server.

## Main files

- `src/main.jsx` — React entry point
- `src/App.jsx` — dashboard, form, validation, search, edit, delete and Local Storage logic
- `src/App.css` — dark-luxury styling and responsive layout
- `index.html` — page title and root element

## GitHub upload

Create a new empty repository on GitHub named `student-registration-management-app`.

Then, in the VS Code terminal inside the project folder, run:

```bash
git init
git add .
git commit -m "Build student registration and management app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/student-registration-management-app.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

If Git asks you to sign in, complete the GitHub authentication in your browser. Do not upload passwords, API keys or private credentials.

## Suggested LinkedIn post

I’m excited to share my Week 2 internship project: **Student Registration & Management App**, built using React.js.

The application allows users to register students, view and search records, edit details, delete records and validate form inputs. I also implemented browser Local Storage to retain student information after refreshing the page.

**Technologies:** React.js, JavaScript, HTML, CSS, Vite and Local Storage.

This project helped me strengthen my understanding of React components, props, state management, event handling and responsive UI development.

#ReactJS #WebDevelopment #Internship #JavaScript #StudentManagement
