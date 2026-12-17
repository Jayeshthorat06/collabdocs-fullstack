# AI Workflow Note

## Tools
AI assistance was used to accelerate project scaffolding, API and component drafting, documentation, and test-case planning.

## Where AI helped
- Translated the assignment into a focused product slice and implementation plan.
- Drafted repetitive TypeScript types, REST route structure, and UI components.
- Suggested validation and authorization test cases.
- Helped produce setup, architecture, and submission documentation.

## Human review and changes
Generated code should not be treated as trusted by default. The implementation deliberately keeps authorization checks in backend services, validates upload type/size on the server, and uses parameterized SQL queries. The scope avoids claiming real-time collaboration or DOCX parsing.

## Verification
- Run the backend automated tests with `npm test`.
- Run `npm run build` in both backend and frontend.
- Manually verify login with both demo users.
- Create a document, edit formatting, refresh, and confirm persistence.
- Import a TXT/Markdown file.
- Share as viewer and editor, then verify each role using the second account.
- Test an unauthorized document ID and confirm the API denies access.

Before submission, the developer should run these checks against their own configured database and deployed environment, record any failures, and update this note to accurately describe the final verification performed.
