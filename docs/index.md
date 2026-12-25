---
layout: home
title: RAnS Booking Documentation
description: Official setup, admin operations, API, and design reference for the Rumah Anak Surga Semarang visit booking system.

hero:
  name: RAnS Booking
  text: Operational and technical guides
  tagline: Everything the RAnS team needs to run visit reservations — from setup and daily operations to API reference.
  image:
    src: /assets/img/rans-dashboard.png
    alt: RAnS Booking - Rumah Anak Surga Semarang visit reservation system
  actions:
    - theme: brand
      text: Fresh Install
      link: /INSTALLATION
    - theme: alt
      text: User Guide
      link: /USERGUIDE

features:
  - title: User Guide
    details: How visitors submit a booking, keep their reference details, and manage a visit when self-service is enabled.
    link: /USERGUIDE
  - title: Fresh Installation
    details: Clean-clone setup for Google OAuth, Apps Script, Cloudflare Pages/Worker, secrets, and AI clients.
    link: /INSTALLATION
  - title: Environment Variables
    details: Where every build variable, runtime variable, and secret belongs.
    link: /ENVIRONMENT_VARIABLES
  - title: API Reference
    details: Webhook/local endpoint contracts, payloads, validation, errors, and behavior notes.
    link: /API
  - title: Architecture
    details: Frontend/backend structure, data model, and booking status flow.
    link: /ARCHITECTURE
  - title: Authentication & Access
    details: Google login, Super Admin bootstrap, per-tab RBAC, and access boundaries.
    link: /AUTHENTICATION
  - title: Design System
    details: Color tokens, typography, components, and RAnS product UI rules.
    link: /DESIGN
  - title: Diagrams
    details: System context, booking lifecycle, integration flows, and deployment topology.
    link: /DIAGRAM
---

<div class="rans-home-sections">

<section class="rans-home-section">  
  <h2 class="rans-home-heading">Pick the right path</h2>
  <p class="rans-home-lead">Three common paths. Use search <kbd>Ctrl</kbd> <kbd>K</kbd> to jump to a topic.</p>

  <div class="rans-link-grid rans-link-grid--three">
    <DocCard href="/docs/INSTALLATION" label="Setup" title="Fresh Installation" desc="From clean clone through Google OAuth, Apps Script, Cloudflare and AI client setup." icon="setup" />
    <DocCard href="/docs/USERGUIDE" label="Operations" title="User Guide" desc="How visitors book and manage a visit." icon="guide" />
    <DocCard href="/docs/API" label="Technical" title="API Reference" desc="Endpoints, payloads, validation, and webhook/local API behavior." icon="api" />
  </div>
</section>

<section class="rans-home-section rans-home-section--split">
  <div class="rans-home-panel">
    <p class="rans-eyebrow">For admins</p>
    <h3 class="rans-home-subheading">Daily work, no guesswork</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/ADMIN-GUIDE">Administrator Guide</a> — account access, configuration, booking operations, and support workflows.</li>
      <li><a href="/docs/USERGUIDE">User Guide</a> — visitor booking and self-service instructions.</li>
      <li><a href="/docs/AUTHENTICATION">Authentication &amp; Access</a> — Google login, roles, and tab permissions.</li>
      <li><a href="/docs/FAQ">FAQ</a> — quick answers for common issues.</li>
      <li><a href="/docs/DIAGRAM">Diagrams</a> — system and integration flow visuals.</li>
    </ul>
  </div>
  <div class="rans-home-panel">
    <p class="rans-eyebrow">For developers</p>
    <h3 class="rans-home-subheading">Understand before changing</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/ARCHITECTURE">Architecture</a> — module map and data flow.</li>
      <li><a href="/docs/API">API Reference</a> — webhook/local endpoints and payloads.</li>
      <li><a href="/docs/AI_AGENT">AI Agent / MCP</a> — remote MCP tools, preview confirmation, capability auth and safety rules.</li>
      <li><a href="/docs/ENVIRONMENT_VARIABLES">Environment Variables</a> — build/runtime variables and secret ownership.</li>
      <li><a href="/docs/DIAGRAM">Diagrams</a> — system and integration visuals.</li>
      <li><a href="/docs/EMAIL">Email &amp; Notifications</a> — templates, variables, send behavior.</li>
      <li><a href="/docs/GLOSSARY">Glossary</a> — RAnS domain terms.</li>
    </ul>
  </div>
</section>

<section class="rans-home-section rans-home-section--note">
  <p class="rans-eyebrow">Note</p>
  <p class="rans-home-note-text">This documentation follows the code in the <code>rans-booking</code> repository. If behavior differs, check the active Apps Script deployment, webhook config, and the running frontend environment.</p>
</section>

</div>
