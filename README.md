# Ops Tracker

Internal request and operations tracking web application built with HTML, CSS, and vanilla JavaScript to manage supplies, hardware, and maintenance requests.

## Live Demo & Repository
* **Live Demo:** `https://federicocomel-git.github.io/task-tracker/`
* **Repository:** `https://github.com/federicocomel-git/task-tracker`

## Key Features
* Create operational requests with category (`Supplies`, `Hardware`, `Maintenance`) and priority (`Low`, `Medium`, `High`).
* Live status counters for **Open**, **In Progress**, and **Resolved** requests.
* Status updates (`Open` → `In Progress` → `Resolved`), status filter buttons (`All`, `Open`, `In Progress`, `Resolved`), instant search across title/category/priority, and item deletion.
* Persistent storage in `localStorage`.

## Tech Stack
* HTML5
* CSS3
* Vanilla JavaScript (`localStorage`)

## Current Limitations & Future Improvements
* Client-side only with `localStorage` persistence; no shared team state, authentication, or backend database.
* Future improvements could include assignee fields, timestamps/audit notes, and JSON backup/restore.
