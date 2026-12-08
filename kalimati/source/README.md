# Kalimati source revision

The source repository is `halimfaroug/kalimati-crafter`, base commit `5336409259b930c2666e3844abd4308ef729a218`. The accompanying patch records the changes used to build the static copy in this repository. It adds an opt-in speech-recognition control, explains its privacy implications, avoids misleading pronunciation scores, and configures a static build at `/kalimati/`.

To reproduce, check out the base commit in the source repository, apply `revision.patch`, install the dependencies from the source repository, and build with Vite. Copy the generated static assets and shell into `kalimati/`, retaining the progress-migration snippet and `/count.js?v=2` in `index.html`. The collection keeps previous hashed assets for existing cached sessions.
