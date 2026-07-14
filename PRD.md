# Antigravity IDE Blueprint: Interactive Next.js Portfolio

## 1. System Context & Architecture

* **Framework:** Next.js (App Router, React 19 optimized).
* **Styling:** Tailwind CSS (utilizing arbitrary values and utilities for glassmorphism).
* **Animations:** Framer Motion (for core UI transitions, hover states, and scroll triggers).
* **Performance Target:** 60fps fluid UI execution, zero cumulative layout shift (CLS), strict semantic HTML wraps under animation components for optimal SEO.

---

## 2. Global Design Tokens & Components

### Theme Configuration (`tailwind.config.js` augmentation)

* **Background:** Deep midnight dark mode (`#0B0F19`) default.
* **Accents:** Cyber Neon Cyan (`#00F2FE`) and Electric Purple (`#4FACFE`).
* **Glassmorphism Glass Class:** `bg-white/[0.03] backdrop-blur-md border border-white/[0.08]`.

### Global Custom Interactions

* **Magnetic Cursor Component:** Create a custom React cursor wrapper utilizing Framer Motion `useMotionValue` and `useSpring`. The cursor circle should scale up and invert blending modes (`mix-blend-mode: difference`) when hovering elements with the `data-magnetic` attribute.
* **Smooth Scroll Container:** Implement an integrated React smooth scroll configuration (or lightweight scroll utility) to normalize kinetic scrolling physics across desktop viewports.

---

## 3. Page Structure & Component Definitions

### Component A: Hero Section (`/app/components/Hero.tsx`)

* **Visual Assets:** Interactive canvas or pure CSS animated grid line background reacting dynamically to cursor client coordinates.
* **Animation Matrix:** Split text string array for the primary name header to execute an immediate stagger-flicker or letter-reveal animation on mount.
* Content Model:


* Name String: `MOHD AMAN ANSARI`

* Subtitle String: `Software Engineer | Flutter & iOS Developer`

* Subtext: `Building high-performance, scalable cross-platform and native mobile experiences.`



* **CTAs:** A magnetic primary button linking to the projects viewport and a structural dynamic download button targeting the portfolio resume assets.

### Component B: Profile Summary & Stats (`/app/components/Summary.tsx`)

* **Visual Animation:** Staggered viewport entrance layout via Framer Motion triggers (`whileInView`).
* **Dynamic Elements:** Implement numeric counter components utilizing React hooks (`useEffect` with frame interpolation) to visually increment integers when scrolled into focus.
* Data Layout:


* *Bio Summary:* Highlight over 5 years of extensive professional practice constructing scalable cross-platform mobile systems with Dart and Flutter.


* *Metrics Counters:*
* `5+` Years Professional Experience


* `10+` Production Deployments


* `50K+` Aggregate Downloads


* `4.5+` Star Store Evaluation Metrics


* `99.9%` Operational Crash-Free Sessions







### Component C: Interactive Experience Timeline (`/app/components/Experience.tsx`)

* **Interaction Model:** A continuous SVG timeline track that dynamically changes fill color from top to bottom based on viewport scroll percentage (`useScroll`). Individual employment nodes scale outwards and display glowing drop-shadow modifiers upon active scroll intersection.
* Dataset Configuration:


* **Node 1:** Software Engineer - Flutter | Hotelogix *(July 2024 - Present)*

* *Key Bullet points:* Architected core Hotelogix Mobile applications utilizing standard Flutter architectures paired with BLOC and MVVM patterns. Boosted operational check-in capabilities by 30% through deep integration of OCR, optical card reading pipelines, secure biometric configurations, and instant local hardware printing arrays servicing 1000+ commercial properties. Managed complete Xcode build lifecycles, distribution provisioning profiles, security certificates, TestFlight deployments, and APNs notification structures.




* **Node 2:** Software Engineer - Flutter | Appinventiv Technologies *(March 2021 - July 2024)*

* *Key Bullet points:* Shipped 10+ robust client production applications crossing diverse commercial verticals including E-Commerce, Social, and Utility architectures, compressing time-to-market windows by 25%. Successfully engineered backend connectors using Firebase integrations, complex GraphQL endpoints, AWS Cognito secure frameworks, and transactional Stripe gateways.







### Component D: Horizontal Project Slider (`/app/components/Projects.tsx`)

* **Interaction Design Reference:** Mirroring fluid asymmetric deck transitions (similar to `aaabadcode.com`). Create a horizontal scroll wrapper pinning vertical navigation until the horizontal timeline cards complete translation. Individual item components must scale, skew slightly on velocity changes, and feature modern dynamic hover-state badge indicators.
* Project Array Models:


1. **Hotelogix Mobile Hotel**

* *Stack:* Flutter, Dart, BLOC, OCR | Android, iOS deployment.


* *Core details:* Implementation of advanced form automation, native optical scanning configurations, biometric secure tokens, and production REST API endpoints.




2. **Dwellspring**

* *Stack:* Flutter, BLOC, In-app Purchase | Android, iOS deployment.


* *Core details:* Custom sound mixer with ambient noise/recorded audio, offline playback, timers/alarms, multiplayer audio engine, Apple/Play IAP integration.




3. **Reel Media: Fan App**

* *Stack:* Flutter, BLOC, Stripe gateway integration.


* *Core details:* Strict BLOC state handling, transactional Stripe engines, automated dynamic PDF generation, micro QR scanner utilities, and secure biometric login layers.




4. **Apex Predator Explorer**

* *Stack:* Swift, SwiftUI, MVVM architectural pattern.


* *Core details:* Pure native iOS configuration featuring NavigationStack, custom scroll wrappers, ObservableObject states, asynchronous native network fetching via Codable protocols, and robust localized error catching.







### Component E: Responsive Skills Matrix (`/app/components/Skills.tsx`)

* **Interaction Model:** An interactive grid of cards categorized by discipline. When a category card is hovered, it expands smoothly using Framer Motion's `layoutId` to reveal floating tag clouds of specific technologies.
* Data Groupings:


* *Mobile Architectures:* Flutter, Dart, Swift, SwiftUI, BLOC, Provider, MVVM, Google ML Kit, FCM/APNs, Cloud Messaging, Performance Tuning.


* *Backend & Data Layers:* REST APIs, GraphQL endpoints, local SQLite storage engines, JSON parsers, Firebase suites.


* *Developer Pipelines:* Xcode environment, Android Studio, Git repositories, Postman tooling, Codemagic CI/CD infrastructure.


* *Gateways & Security:* Firebase Auth structures, AWS Cognito frameworks, Stripe processing, Razorpay APIs, Play Billing / Apple Native IAP mechanics.





### Component F: Footer & Contact Canvas (`/app/components/Footer.tsx`)

* **Layout Structure:** Two-column interactive layout.
* *Left:* Academic breakdown displaying B.Tech achievement (9.1 CGPA) from Integral University, Lucknow.


* *Right:* Active contact center containing high-contrast, magnetic social elements.


* Communications Node:


* Primary Mail destination: `mdaman5797@gmail.com`

* Direct Cellular Line: `+91 8887591126`

* GitHub asset reference: `[github.com/Aman5797](https://github.com/Aman5797)`

* LinkedIn network connector: `[linkedin.com/mdamanansari](https://linkedin.com/mdamanansari)`




---

## 4. Prompt Instructions for Antigravity IDE Engine

> "Generate clean, modern, fully responsive Next.js functional components matching the architectural blocks defined above. Ensure all Framer Motion hooks implement semantic animations that execute without performance layout shifts. Utilize Tailwind utility naming conventions for all background canvas layouts, custom glass styles, and glowing borders. Isolate state management within clean hooks and add comprehensive comments to explain animation transitions."