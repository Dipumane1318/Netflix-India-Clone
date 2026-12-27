# 🎬 Netflix India Clone | Interactive Streaming Platform

<p align="center">
  <img src="assets/images/logo-cineflix.svg" alt="CineFlix Demo Logo" width="220"/>
</p>

<p align="center">
  A modern, responsive Netflix India-inspired streaming platform built using **HTML5, CSS3, and Vanilla JavaScript**.
  <br/>
  Featuring multilingual support, interactive browsing, user profiles, personalized watchlists, and a custom video player.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"/>
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3"/>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Responsive-Design-success?style=for-the-badge" alt="Responsive Design"/>
  <img src="https://img.shields.io/badge/GitHub-Pages-222222?style=for-the-badge&logo=github" alt="GitHub Pages"/>
</p>

<p align="center">
  🌐 Live Demo:
  <a href="https://netflix-india-clone.onrender.com"> <strong>https://netflix-india-clone.onrender.com</strong></a>
</p>

---

## 📌 Project Overview

**Netflix India Clone** is a front-end web development project designed to recreate the experience of a modern streaming platform.

The application includes a cinematic landing page, interactive content catalog, profile management, search functionality, multilingual interface, personalized watchlists, and a custom video preview player.

The project focuses on practical front-end engineering concepts, including DOM manipulation, JavaScript application logic, responsive UI development, browser storage, event handling, and reusable components.

**Live Demo:** [https://netflix-india-clone.onrender.com](https://netflix-india-clone.onrender.com)  
**Project Type:** Front-End Development  
**Development Approach:** Pure HTML, CSS, and JavaScript  
**Architecture:** Client-Side Application  
**Storage:** Browser LocalStorage  
**Backend:** Not connected (Demo application)

## ✨ Key Features

### 1. Cinematic Landing Page

- Modern Netflix-inspired landing page.
- Responsive navigation with sticky glass-effect header.
- Animated hero background and cinematic red glow divider.
- SEO metadata and favicon integration.
- Responsive layouts for desktop, tablet, and mobile.

### 2. Multilingual Interface

- English, Hindi, and Marathi language support.
- Instant UI language switching.
- Translated validation messages, pricing plans, and FAQs.
- Language preference persists using LocalStorage.

### 3. Safe Zero-Password Demo Launcher

- Always-visible educational portfolio disclaimer banner.
- Optional display-name launcher (zero email/password collection).
- Interactive demo plan picker (`Mobile`, `Basic`, `Standard`, `Premium`).
- One-click **Enter Instantly as Guest** mode.

### 4. Trending Movies & TV Shows

- Top 10 India content carousel.
- Genre-based filtering.
- Horizontal scrolling and navigation controls.
- Custom local poster artwork.
- Interactive preview and My List actions.

### 5. Streaming Platform Showcase

- Smart TV interface with local video preview.
- Mobile offline download simulation.
- Multi-device viewing showcase.
- Kids profile with age-appropriate catalog filtering.

### 6. Subscription Plans

- Mobile, Basic, Standard, and Premium plans.
- Monthly and annual billing toggle.
- Interactive plan comparison.
- Selected plan integration with the sign-up flow.

### 7. Interactive Browse Application

- Multiple user profiles.
- Custom profile creation.
- Featured billboard with rotating content.
- Continue Watching section.
- Top 10 India and genre-based content rows.
- Personalized My List functionality.

### 8. Search & Content Discovery

- Live search with debounced input.
- Search by movie title, genre, cast, director, and year.
- Category navigation:
  - Home
  - TV Shows
  - Movies
  - New & Popular
  - My List

### 9. Movie & Series Details

- Detailed content information.
- Cast, director, genres, and audio languages.
- Match percentage display.
- Episodes list for TV series.
- Like and My List functionality.
- More Like This recommendations.

### 10. Custom Trailer Player (10 Unique Animated Previews)

- Every movie and series plays its own distinct **18-second HTML5 Canvas + Web Audio API trailer** (4 cross-dissolved shots, custom atmospheric FX, title card reveals, and a unique procedural soundscape per title).
- Live chapter badge (`Cold Open`, feature scenes, `Title Reveal`).
- Play and pause controls with auto-fading overlay UI.
- Previous / Next trailer switching right inside the player.
- Progress seeking with automatic Continue Watching persistence.
- 5-second forward and backward skip controls.
- Volume, mute, and playback speed selection (`0.75x`–`1.5x`).
- Fullscreen mode.
- Keyboard shortcuts (`Space`, `M`, `ArrowLeft`, `ArrowRight`, `N`, `P`, `Esc`).

## 🛠️ Technology Stack

| Technology               | Purpose                                                      |
| ------------------------ | ------------------------------------------------------------ |
| HTML5                    | Semantic structure and application layout                    |
| CSS3                     | Responsive styling, animations, and UI design                |
| JavaScript (ES6+)        | Application logic and interactivity                          |
| DOM Manipulation         | Dynamic UI updates and event handling                        |
| LocalStorage             | Profiles, language, watchlist, and progress persistence      |
| HTML5 Canvas & Web Audio | 10 unique animated movie trailers and procedural soundscapes |
| HTML5 Video API          | Smart TV mockup video loop preview                           |
| SVG                      | Custom graphics and poster artwork                           |
| Git & GitHub             | Version control and project hosting                          |

## 📂 Project Structure

```text
netflix_india_clone/
│
├── index.html
├── style.css
├── favicon.ico
├── README.md
│
├── js/
│   ├── i18n.js
│   ├── data.js
│   ├── trailers.js
│   └── app.js
│
└── assets/
    ├── images/
    │   ├── bg.jpg
    │   ├── logo-cineflix.svg
    │   └── posters/
    │       ├── poster-01
    │       ├── poster-02
    │       └── ...
    │
    └── video/
        └── Video.m4v
```

## 🚀 Getting Started

### Prerequisites

- Modern web browser.
- Git (optional).
- VS Code (recommended).

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Dipumane1318/Netflix-India-Clone.git
```

**2. Open the project**

```bash
cd Netflix-India-Clone
```

**3. Run the application**

Open `index.html` in your browser or use VS Code Live Server.

Alternatively:

```bash
python -m http.server 5500
```

Visit:

```text
http://localhost:5500
```

## 🎯 Learning Outcomes & Technical Skills

This project demonstrates practical experience with:

- Building responsive web applications from scratch.
- Writing structured HTML and modular JavaScript.
- Implementing multilingual application interfaces.
- Managing application state using JavaScript.
- Using LocalStorage for persistent browser data.
- Developing search, filtering, and carousel functionality.
- Working with browser video APIs.
- Implementing custom interactive UI components.
- Handling form validation and user interactions.
- Organizing front-end project architecture.

## 🔐 Authentication & Security Disclaimer

This is an educational front-end demonstration.

User registration, membership creation, profiles, and subscription plans are simulated using browser-side JavaScript and LocalStorage.

There is no real backend authentication, database, payment processing, or production-grade account security.

A production application would require secure backend authentication, password hashing, server-side authorization, database integration, and payment gateway integration.

## ⚠️ Disclaimer

This project is an independent educational clone inspired by the Netflix streaming interface.

It is not affiliated with, endorsed by, or officially connected to Netflix, Inc.

Netflix branding and related assets belong to their respective owners. This project is intended for learning and portfolio demonstration purposes only.

## 👨‍💻 Developer

**Dipak Sunil Mane**

Computer Engineering | Aspiring Full Stack Developer

Interested in Full Stack Development, MERN Stack, Web Technologies, and AI-powered Applications.

<p>
  <a href="https://github.com/Dipumane1318">GitHub</a> •
  <a href="https://linkedin.com/in/dipak-mane-b11abb318/">LinkedIn</a> •
  <a href="mailto:dipakmane9322@gmail.com">Email</a>
</p>

---

<p align="center">
  <b>Built with ❤️ using HTML, CSS & JavaScript</b>
  <br/>
  <i>Learning by building real-world projects.</i>
</p>
