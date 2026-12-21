# AI workflow note

I used an AI coding assistant to accelerate the initial scaffold, critique the scope, and generate a first pass of the browser UI, API, and documentation.

AI materially helped with:

- translating the open-ended prompt into a small product slice;
- getting the server/client wiring and responsive visual system started quickly;
- identifying the need for server-side ownership checks and import validation;
- drafting reviewer-oriented setup and tradeoff documentation.

I changed or rejected generated output by keeping the project dependency-free, using a local JSON store that is easy to inspect, adding explicit access checks for every document route, escaping imported text, rejecting unsupported extensions, and writing tests for Markdown conversion and XSS-safe import. I verified the result with `node --test`, direct API checks for save/share/access behavior, and a manual browser preview of the locally served application.
