# Project 1: Student Grade & Record Management System

A **Student Grade & Record Management System** mini project built in **two versions**:
1. **Interactive Web App (`index.html`)** — Ready to publish directly on **GitHub Pages** for your portfolio live link.
2. **Python CLI (`main.py`)** — Original OOP-driven terminal application with JSON persistence.

Both versions share the **exact same `students.json` data format**, so you can export data from the web app and load it in Python (or vice-versa).

## Features
- Register, edit, and delete student records with unique ID, department, and dynamic subjects (0–100 marks)
- Live calculation preview for **Average (%)**, **GPA (10-point scale)**, **Letter Grade (`O`–`F`)**, and **Distinction Badge**
- Search by ID, name, or department + status filter + sorting (ID, Highest/Lowest GPA, Name)
- Class summary dashboard (Total Students, Class Average, Avg GPA, Distinction count, Topper card, Grade Distribution chart)
- Printable **Student Marksheet** modal
- **Light / Dark theme** toggle (matching the portfolio Purple & White theme)
- Browser **`localStorage` persistence** + **Export / Import `students.json`**
- Sample data loader for instant live demos

## Project Structure
```text
Project1/
├── index.html   # Web app UI (GitHub Pages entry point)
├── style.css    # Responsive Purple & White / Dark theme styles
├── app.js       # OOP Student & Manager classes + UI logic
├── main.py      # Python 3 CLI version (standard library only)
└── README.md    # Documentation & GitHub Pages deploy steps
```

## Run Locally
### Web App
Open [index.html](index.html) directly in any browser.

### Python CLI
```bash
python main.py
```

## Publish on GitHub Pages (Get Live Link)
From inside the `Project1` folder:
```bash
git init
git add .
git commit -m "Add Student Grade & Record Management System"
git branch -M main
git remote add origin https://github.com/Hariharasudhan-003/student-grade-management.git
git push -u origin main
```
Then on GitHub:
1. Open the repository → **Settings** → **Pages**
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**
4. Your live link will be ready at:
   `https://hariharasudhan-003.github.io/student-grade-management/`
