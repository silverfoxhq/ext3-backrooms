# Chrome test cleanup for ext3-backrooms

For every browser test of this game, including one-off commands and scratch scripts, make cleanup part of the test itself. It must run without another Gemini turn or any remaining credits.

- Before reusing a script, check its cleanup paths and fix any gaps. Keep the existing rendering settings.
- Start a dedicated browser with a unique temporary profile. Track the browser launched by this run. Never close personal Chrome windows, another test's browser, or processes found only by name or port.
- Register cleanup at launch. Cover startup failures, successful completion, errors, cancellation, and timeouts. Use a finally block and handle SIGINT and SIGTERM. For abrupt runner exits, use a browser lifetime tied to the runner or an independent, time-limited supervisor for this run.
- Set a finite deadline appropriate to the test and print a warning before it expires. Ask the owned browser to close gracefully, wait for exit, and stop only that run's own remaining processes if necessary. Close its local server and connections too.
- Verify that the browser and its helpers have exited before reporting success. Report any leftover process IDs or unverified cleanup explicitly. Exercise both normal completion and an early failure when changing the test launcher.
