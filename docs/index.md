---
layout: home
title: Home
description: Clear guides for visitors, staff, administrators, installers, developers, and integration partners.

hero:
  name: RAnS Booking
  text: 'Visiting, <span class="rans-hero-highlight">made clear</span> and <span class="rans-hero-highlight">well coordinated.</span>'
  tagline: A calm, practical guide to arranging visits at Rumah Anak Surga Semarang and managing the work behind them.
  image:
    src: /assets/img/rans-dashboard.png
    alt: RAnS Booking administration dashboard
  actions:
    - theme: brand
      text: What is RAnS Booking?
      link: /INTRODUCTION
    - theme: alt
      text: Administrator guide
      link: /administrator/

features:
  - title: Visitors
    details: Arrange a visit, understand what happens next, and manage an existing booking.
    link: /USERGUIDE
  - title: Staff & Administrators
    details: Review reservations, manage daily operations, and understand account access.
    link: /administrator/
  - title: Installation & Operations
    details: Set up the system, configure its services, and verify a deployment.
    link: /INSTALLATION
  - title: Developers
    details: Understand the application structure, local setup, and technical references.
    link: /DEVELOPMENT
---

<div class="rans-home-sections">

<section class="rans-home-section">
  <h2 class="rans-home-heading">Choose your path</h2>
  <div class="rans-link-grid rans-link-grid--three">
    <DocCard href="/docs/INSTALLATION" label="For installers" title="Set up the system" desc="Follow the installation and handover process, including the required service configuration." icon="setup" />
    <DocCard href="/docs/DEVELOPMENT" label="For developers" title="Set up and develop safely" desc="Prepare a safe local environment, run checks, and find the technical references you need." icon="api" />
    <DocCard href="/docs/integrations/INTEGRATION_ARCHITECTURE" label="For integration partners" title="Connect a service" desc="Understand the integration architecture before using REST or remote MCP." icon="shield" />
  </div>
</section>

<section class="rans-home-section rans-home-section--split">
  <div class="rans-home-panel">
    <p class="rans-eyebrow">New to the booking process?</p>
    <h3 class="rans-home-subheading">A clear path from request to reference</h3>
    <ol class="rans-home-list">
      <li>Enter visitor and organization details.</li>
      <li>Choose an available visit date and time.</li>
      <li>Review the information before submitting.</li>
      <li>Keep the booking ID and confirmation code shown after submission.</li>
    </ol>
    <p><a href="/docs/USERGUIDE">Read the visitor guide</a> for the complete instructions and self-service conditions.</p>
  </div>
  <div class="rans-home-panel">
    <p class="rans-eyebrow">Need a specific answer?</p>
    <h3 class="rans-home-subheading">Find the right reference</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/FAQ">Frequently asked questions</a> for common situations.</li>
      <li><a href="/docs/TROUBLESHOOTING">Troubleshooting</a> for step-by-step checks when something does not work.</li>
      <li><a href="/docs/administrator/">Administrator guide</a> for staff workflows.</li>
      <li><a href="/docs/INSTALLATION">Installation guide</a> for setup and handover.</li>
      <li><a href="/docs/integrations/REST_API">REST API guide</a> for external services.</li>
    </ul>
  </div>
</section>

<section class="rans-home-section rans-home-section--note">
  <p class="rans-eyebrow">Documentation note</p>
  <p class="rans-home-note-text">These guides describe the repository implementation. Deployment-specific settings can differ. If a live screen or service behaves differently, verify the active application version and its configured environment before making changes.</p>
</section>

</div>
