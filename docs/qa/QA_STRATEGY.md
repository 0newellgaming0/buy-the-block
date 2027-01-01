# QA strategy

Required acceptance gates are content validation, automated tests, deterministic simulation, Pages/PWA build, workspace packaging, and browser smoke checks. The additive progressive workflows add focused suites for economy/progression, accessibility/usability, performance/soak, content/assets, security/privacy, and deployment/recovery.

A suite is passing only when its executable tests run and succeed. A missing npm script is recorded as `not-configured`, not a pass. Browser and hosted workflow results must be tied to the exact commit SHA being evaluated.
