# What is RAnS Booking?

RAnS Booking is the visit reservation and operations system used by Rumah Anak Surga Semarang. It gives visitors a clear way to request a visit and gives the RAnS team a shared place to review reservations and coordinate the schedule.

The system is designed around a simple principle: visits should be easy to arrange while respecting the children's care routines, available capacity, and the team's operational needs.

<details>
<summary>Table of Contents</summary>

- [Who uses it?](#who-uses-it)
- [How a visitor booking works](#how-a-visitor-booking-works)
- [What can I do next?](#what-can-i-do-next)
- [A note about access and privacy](#a-note-about-access-and-privacy)

</details>

## Table of Contents

<details>
<summary>Show / hide</summary>

- [Who uses it?](#who-uses-it)
- [How a visitor booking works](#how-a-visitor-booking-works)
- [What can I do next?](#what-can-i-do-next)
- [A note about access and privacy](#a-note-about-access-and-privacy)

</details>

## Who uses it?

[↑ Back to TOC](#table-of-contents)

- **Visitors and families** use the public booking page to request a visit, check the information shown by RAnS, and keep their booking reference.
- **RAnS staff and administrators** use the administration portal to review requests, manage schedules, and carry out the operational tasks allowed by their account permissions.
- **Developers and integration partners** use the technical documentation to understand the application, connect supported services, and maintain the system.

## How a visitor booking works

[↑ Back to TOC](#table-of-contents)

The public booking form guides visitors through four steps:

1. **Personal information**: provide the contact and visitor details requested by the form.
2. **Schedule and time slot**: choose an available date and time.
3. **Visit plan**: provide the visitor count and visit purpose, plus any optional details shown.
4. **Confirmation**: review the information and submit the request.

After a successful submission, keep both the **Booking ID** and **Confirmation Code**. These are reference details for retrieving or managing the booking when public self-service is available.

A submitted request is not necessarily approved immediately. Its status depends on the approval policy configured by RAnS. Check the result shown by the application and any follow-up communication.

## What can I do next?

[↑ Back to TOC](#table-of-contents)

- [Book or manage a visit](./USERGUIDE.md) if you are a visitor.
- [Use the administration portal](./ADMIN-GUIDE.md) if you are an authorized staff member.
- [Install and hand over the system](./INSTALLATION.md) if you are responsible for deployment.
- [Understand the application](./ARCHITECTURE.md) if you are a developer.
- [Connect an external service](./integrations/INTEGRATION_ARCHITECTURE.md) if you are an integration partner.

## A note about access and privacy

[↑ Back to TOC](#table-of-contents)

The public booking experience and the administration portal have different access boundaries. Visitors should keep their Booking ID and Confirmation Code private. Administrative actions are available only through the authorized portal and are governed by account permissions.

For detailed instructions, use the guide for your role. If a live deployment behaves differently from this documentation, verify the deployed version and its configuration before taking operational action.

