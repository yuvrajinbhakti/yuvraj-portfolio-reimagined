// Long-form write-ups for the projects worth reading about in depth.
//
// Every number here comes from resume.tex. The connecting prose frames those
// facts as a narrative — if any framing misstates a decision you actually made,
// edit the words (`body`, and the `detail` under it); the metrics are the
// load-bearing part.
//
// `slug` drives the /work/:slug route. `projectId` links back to an entry in
// `projects` (constants/index.js) so cards can deep-link into the write-up.
//
// A section is a `heading` and a `body`. The long ones say their point in two
// or three sentences (with `points` where it is a list), show it (`figure`:
// the name of a drawing in StudyFigure.jsx, or a plain shape described in
// place as `{ kind, caption, … }`) and may close on a line to take away
// (`note`). What such a section used to say at length is kept under it as
// `detail`, closed until asked for, so the depth is there for the reader who
// wants it and out of the way of the one who does not. Figures use the
// numbers of their own section and no others.

// A check that did not pass, in a figure that is a table of them (see "sides"
// in StudyFigure).
const FAILS = { text: 'fails', tone: 'warn' };

export const caseStudies = [
  {
    slug: 'real-time-code-editor',
    projectId: 1,
    title: 'Real-Time Collaborative Code Editor',
    tagline: 'It held a thousand concurrent clients. When I finally read the sync code, there was no merge logic to be wrong.',
    role: 'Solo project: design, build, deploy',
    stack: ['React', 'Node.js', 'Socket.IO', 'Redis', 'Docker', 'Nginx', 'Bull', 'Prometheus', 'Grafana'],
    links: {
      // Verified answering: 200 in ~450ms across four spaced probes.
      //
      // Worth knowing that this host sleeps. It was measured completely
      // unresponsive once — 65 seconds, no reply — and came back on its own
      // minutes later, so the first visitor after a quiet spell may wait
      // through a cold start of half a minute or more while the free tier
      // wakes the container. That is not a broken link, but it is the reason
      // the second button below exists: something that answers instantly and
      // cannot sleep.
      demo: 'https://real-time-code-editor-codebuddy.onrender.com/',
      code: 'https://github.com/yuvrajinbhakti/Real-Time-Collaborative-Code-Editor',
    },
    // Alongside the demo rather than instead of it.
    //
    // A live demo of a *collaborative* editor, opened by one person, shows
    // nothing — two cursors converging on one line is the whole point, and a
    // single visitor cannot produce that. The playground runs this project's
    // actual algorithm, interactively, with both edits applied side by side.
    // It loads instantly, never sleeps, and demonstrates the part the write-up
    // is actually about.
    //
    // Deliberately not labelled "live demo": it is the algorithm, not the
    // deployed application, and saying otherwise would be an overclaim.
    tryIt: {
      to: '/playground?example=operational-transform#code-playground',
      label: 'Run the algorithm',
    },
    // What stands behind it now. The card's sentence already says what was
    // wrong; a number that says it again makes the fault the headline.
    headline: { metric: 3 },
    // The load-test numbers are in the prose below, next to the section that
    // explains what they did and did not prove. They measured a sync layer
    // that no longer exists, so they are not the headline for this code.
    metrics: [
      { value: '16.2%', label: 'of concurrent edit pairs diverged' },
      { value: '0', label: 'imports of the OT library already in package.json' },
      { value: '6', label: 'bugs found by running it, not by reading it' },
      { value: '157', label: 'tests behind the merge logic now' },
    ],
    sections: [
      {
        heading: 'The problem',
        body: 'Two people editing the same line at the same time is the hard part of collaborative editing. Naive approaches lose keystrokes: the last write wins and the other person\'s work quietly disappears. Getting this right means every client has to converge on the same document, no matter what order the edits arrive in.',
      },
      {
        heading: 'Operational Transform, and the sentence I should not have written',
        body:
          'Edits are sent as operations rather than whole-document snapshots, and each one is transformed against the concurrent operations it did not see. This section used to say that two people can type in the same place and both edits survive. That was a description of the intention, not a report of a measurement, and when I finally measured it the answer was no.',
        detail: [
          {
            heading: 'The design, and how long the sentence stayed',
            body:
              'Edits are sent as operations rather than whole-document snapshots, and each operation is transformed against any concurrent operations it did not see before being applied. Redis clustering keeps that shared state consistent across server instances rather than trapping a session on one box. This section used to end by saying that two people can type in the same place and both edits survive, with every client ending up at the same result. That is what Operational Transform is for and it is what I believed I had built — but it was a description of the intention, not a report of a measurement, and when I finally measured it the answer was no. The paragraph stayed here, wrong, for as long as it took me to think of testing it.',
          },
        ],
      },
      {
        heading: 'Scaling past one server',
        body: 'WebSocket connections are stateful, which makes horizontal scaling awkward — a client is pinned to whichever server it connected to. The deployment runs multiple containers behind Nginx load balancing, with Bull message queues carrying work between them, so servers can communicate and the system scales out instead of up.',
      },
      {
        heading: 'What the load test proved, and what it could not',
        body:
          'At 1,000 concurrent clients it processed over 10,000 operations per second at 75ms P95, with an error rate below 0.5%. Every one of those numbers is real, and every one of them is about throughput. A load test asks whether the server keeps up. It cannot ask whether the answer is right.',
        figure: {
          kind: 'panels',
          caption: 'The graphs were green the entire time the merge logic was wrong.',
          panels: [
            {
              title: 'Does the server keep up?',
              line: '1,000 concurrent clients, under sustained load',
              result: '10,000+ ops/s',
              tone: 'good',
              note: '75ms P95, error rate below 0.5%',
            },
            {
              title: 'Is the answer right?',
              line: 'Two clients end a session holding different documents',
              result: 'Not asked',
              tone: 'warn',
              note: 'Not an error, a timeout or a dropped connection: two successful requests',
            },
          ],
        },
        note:
          'The monitoring was less real than this section implied, too. Prometheus had been scraping /metrics every fifteen seconds since it was written, and no route ever served it. It does now.',
        detail: [
          {
            heading: 'What the numbers are about',
            body:
              'The stack ships with Prometheus and Grafana and was put under sustained load. At 1,000 concurrent clients it processed over 10,000 operations per second at 75ms P95, with an error rate below 0.5%, and instrumentation surfaces an incident in under 30 seconds rather than leaving it for a user to find. Every one of those numbers is real and every one of them is about throughput. A load test asks whether the server keeps up; it cannot ask whether the answer is right, because it has no idea what the right answer is. Two clients ending a session holding different documents is not an error, a timeout or a dropped connection — it is two successful requests. The graphs were green the entire time the merge logic was wrong.',
          },
          {
            heading: 'A scrape target that did not exist',
            body:
              'Those numbers also measured the sync layer as it was then, not the one described below. And the monitoring was less real than this section implied: prometheus.yml had been scraping /metrics every fifteen seconds since it was written, the load test hit the same path, prom-client was installed — and no route ever served it. The scrape target did not exist. It does now, reporting operations by outcome, how long each takes to order, and how much history each room is holding.',
          },
        ],
      },
      {
        heading: 'How I found out',
        body:
          'Operational Transform has exactly one law, called TP1: for two edits written against the same document, applying yours then theirs must give the same text as applying theirs then yours. That can be checked without knowing the right answer in advance: generate two random concurrent edits, run both orders, compare.',
        figure: 'diverged',
        note:
          'Delete against delete was worst, then insert against insert, then the mixed cases. None of them would ever appear in manual testing, because they only fire when two edits genuinely overlap.',
        detail: [
          {
            heading: 'The test, as it was run',
            body:
              'Operational Transform has exactly one law, called TP1: for two edits written against the same document, applying yours then theirs must give the same text as applying theirs then yours. That is checkable without knowing the right answer in advance — generate two random concurrent edits, run both orders, compare. Against short documents and a small alphabet, so that edits collide often, 16.2% of 20,000 pairs came back different. Delete against delete was worst, then insert against insert, then the mixed cases. Every one of those pairs is two people losing each other\'s work, and none of them would ever appear in manual testing, because they only fire when two edits genuinely overlap.',
          },
        ],
      },
      {
        heading: 'Going back to fix it, and what I found instead',
        body:
          'The corrected transform now lives in ot-core, which is published to npm and has its own write-up next to this one. Wiring it into the application meant reading the sync code properly for the first time in a long while. I had called the merge logic wrong. There was no merge logic.',
        figure: {
          kind: 'sides',
          caption: 'sharedb, a complete Operational Transform implementation, had been sitting in package.json the entire time, imported by exactly zero lines.',
          heads: ['What this page described', 'What the file did'],
          tones: [null, 'warn'],
          rows: [
            ['Edits sent as operations, not whole-document snapshots', 'Every keystroke emitted the entire file'],
            ['Each operation transformed before being applied', 'Every arriving message replaced the entire file'],
            ['Shared state kept consistent across servers', 'The server held no document at all'],
            ['Merge logic that was wrong', 'No merge logic: the later message won the whole file'],
          ],
        },
        detail: [
          {
            heading: 'Why the library came first',
            body:
              'The corrected transform, the convergence tests, a client state machine, a server and editor bindings all live in ot-core, which is published to npm and has its own write-up next to this one. Extracting it forced the part that mattered: an algorithm inside an application can hide behind the application, and one in a library with a test suite cannot.',
          },
          {
            heading: 'Reading the sync code',
            body:
              'Then I came back to wire the library into the application, which meant reading the sync code properly for the first time in a long while. Every keystroke emitted the entire file. Every arriving message replaced the entire file. The server held no document at all — it rebroadcast whatever it was handed, and a new joiner was brought up to date by asking another client to mail them its text. So the sentence at the top of this page was too generous to itself. I had called the merge logic wrong; there was no merge logic. Two people typing within a round trip of each other did not merge badly, the later message won the whole file and the other person\'s work was gone. And sharedb — a complete Operational Transform implementation — had been sitting in package.json the entire time, imported by exactly zero lines.',
          },
        ],
      },
      {
        heading: 'What it took to actually land it',
        body:
          'The application now holds an ot-core client per editor and the server holds one authority per room: clients send operations, the server orders them and rebases late ones against everything that landed while they were in flight.',
        points: [
          'Remote cursors move with the text rather than being redrawn from stale offsets.',
          'Undo undoes only your own edits. The editor\'s own stack would undo everybody\'s.',
          'Every client initialised twice, and the second time emptied the room for everyone in it. A whole-document replacement is never translated into an operation now.',
          'Verified with two browsers in one room, typing at the same position: both edits survived, both tabs agreed, and each saw the other\'s caret.',
        ],
        detail: [
          {
            heading: 'Cursors and undo',
            body:
              'The application now holds an ot-core client per editor and the server holds one authority per room: clients send operations, the server orders them and rebases late ones against everything that landed while they were in flight. Remote cursors move with the text rather than being redrawn from stale offsets, and undo undoes only your own edits — the editor\'s own stack would undo everybody\'s, because from its point of view somebody else\'s operation is just another change to the document.',
          },
          {
            heading: 'The bug that emptied the room',
            body:
              'Two bugs turned up that no amount of reading would have found. The server sent the document both on join and in reply to the client\'s request, so every client initialised twice, and the second initialisation replaced the document while the collaborative binding was already attached — which reported replacing the document as an edit and emptied the room for everyone in it. That one also changed the library: a whole-document replacement is never translated into an operation now, because something that can wipe a document when it is used slightly wrong should not depend on the application being careful. Verified with two browsers in one room, typing at the same position: both edits survived, both tabs agreed, and each saw the other\'s caret.',
          },
        ],
      },
      {
        heading: 'Right code is not a working demo',
        body:
          'The editing was correct and the site was still broken, which took four more failures to sort out. Every one of them was found by running the thing rather than reading it.',
        points: [
          'Two people joining a room saw a phantom third with no name.',
          'A metrics gauge counting connected sockets climbed and never came down.',
          'The Docker image built cleanly and died on startup.',
          'The deployed page told every visitor\'s browser to open a socket to their own machine.',
        ],
        detail: [
          {
            heading: 'The phantom and the gauge',
            body:
              'The editing was correct and the site was still broken, which took four more failures to sort out — and every one of them was found by running the thing rather than reading it. Two people joining a room saw a phantom third with no name, because the server cleared a departing socket\'s username before it had left the room and the client only ever removes people on an explicit goodbye. A metrics gauge counting connected sockets climbed and never came down, because Engine.IO has not decremented its count yet at the moment the disconnect event fires.',
          },
          {
            heading: 'The image and the address',
            body:
              'The Docker image built cleanly and died on startup, because the Dockerfile listed the files to copy by hand and nobody had added the two new modules to that list — then the next build failed outright on a directory in that same list that does not exist, so the list is gone and the image copies the repository. And the deployed page told every visitor\'s browser to open a socket to their own machine, because the bundle fell back to localhost when a build-time variable was unset, which under a Docker build it always is. The server had been correct and unreachable for hours. It connects to the origin serving the page now, which needs no configuration to be right.',
          },
        ],
      },
    ],
    takeaway:
      'I built the monitoring, ran the load test, read the graphs and concluded it worked. All of that was real and none of it was evidence for the claim I was actually making. The thing I would do differently is not "test more" — it is noticing when a sentence I have written is a description of what I intended rather than a report of something I checked. Twice, as it turned out: first the claim that edits converged, and then the claim that the merge logic was merely wrong. I wrote the second one on this page while the code did not merge at all, because I was describing the design I remembered instead of the file I could have opened.',
  },
  {
    slug: 'secure-file-sharing',
    projectId: 2,
    title: 'File Sharing App',
    tagline: 'Every file it stored was in plaintext, and the dashboard said otherwise.',
    role: 'Solo project: design, build, deploy',
    stack: ['React', 'Node.js', 'Express', 'MongoDB', 'Redis', 'JWT', 'AES-256-GCM', 'Docker'],
    links: {
      demo: 'https://file-sharing-eight-wheat.vercel.app/',
      code: 'https://github.com/yuvrajinbhakti/FileSharing',
    },
    headline: { metric: 3 },
    metrics: [
      { value: '0', label: 'files that were actually encrypted, before' },
      { value: '4', label: 'calls to a Node function that does not exist' },
      { value: '14', label: 'months the deploy failed with no failure shown' },
      { value: '79', label: 'tests behind it now, none of which existed' },
    ],
    sections: [
      {
        heading: 'The problem',
        body:
          'Most quick file-sharing tools trade security for convenience: links never expire, files sit unencrypted, and nobody can tell you afterwards who opened what. That is fine for a holiday photo and unacceptable for a signed contract.',
      },
      {
        heading: 'What it was supposed to do',
        body:
          'Six things. Every part of it now runs, which is a sentence I could not have written when I started reading this code.',
        points: [
          'Encrypt every file at rest with AES-256-GCM, which authenticates the ciphertext as well as hiding it, so tampering is detected rather than silently decrypted.',
          'Put access behind JWT authentication with per-user roles.',
          'Write every access to an audit log in MongoDB, so the system can say exactly who touched a document and when.',
          'Expire files on a schedule rather than leaving them forever.',
          'Hand somebody a link to one file, bounded by an expiry, a download count, optionally a password or a named recipient, without making them sign up for an account.',
          'Select several files and take them as one archive, or delete them together.',
        ],
      },
      {
        heading: 'It stored everything in plaintext',
        body:
          'The encryption module calls crypto.createCipherGCM. There is no such function in Node, so every call threw. The upload controller caught the error and stored the file unencrypted, while the dashboard told every user their files would be encrypted.',
        figure: {
          kind: 'chain',
          caption: 'Not merely silent: the failure was converted into apparent success.',
          steps: [
            {
              title: 'The dashboard, to every user',
              text: '\u201cyour files will be encrypted with AES-256 before storage\u201d',
            },
            {
              title: 'The encryption module calls crypto.createCipherGCM',
              text: 'There is no such function in Node. Every call threw, at all four sites.',
              tone: 'warn',
            },
            {
              title: 'The upload controller catches the error',
              text: 'It assembles what the code itself called a \u201cfake encryption result\u201d',
              tone: 'warn',
            },
            {
              title: 'The file is written to disk in the clear',
              text: 'Every file this application ever stored',
              tone: 'warn',
            },
          ],
        },
        detail: [
          {
            heading: 'A function that does not exist',
            body:
              'I went looking for numbers on this page I could not defend, and found something worse than a soft metric. The encryption module calls crypto.createCipherGCM. There is no such function in Node — the API is createCipheriv, and the GCM part comes from the algorithm string. Every call threw. All four sites had it, both directions.',
          },
          {
            heading: 'What made it quiet',
            body:
              'That alone would have been loud, an upload failing visibly. What made it quiet was the next fifteen lines: the upload controller caught the error and fell back to storing the file unencrypted, assembling what the code itself called a \u201cfake encryption result\u201d so the rest of the pipeline would accept it. So the failure was not merely silent, it was converted into apparent success. Meanwhile the dashboard told every user \u201cyour files will be encrypted with AES-256 before storage\u201d. Every file this application ever stored was written to disk in the clear.',
          },
        ],
      },
      {
        heading: 'Why nothing caught it',
        body:
          'Everything around the mistake was right, which is exactly why it survived. Uploads succeeded, downloads returned the right bytes, and the audit log filled up, because a plaintext file round-trips perfectly. The fix is four characters, four times.',
        detail: [
          {
            heading: 'The whole shape of a careful implementation',
            body:
              'Everything around the mistake was right, which is exactly why it survived. A fresh IV per file, getAuthTag on the way out, setAuthTag on the way back in, the algorithm string correct at the top of the file — the whole shape of a careful GCM implementation, with one function name in the middle that does not exist. It reads correctly. It passes review. Uploads succeeded, downloads returned the right bytes, and the audit log filled up, because a plaintext file round-trips perfectly. Nothing in the product could tell the difference between working encryption and none at all, and nothing was checking. The fix is four characters, four times.',
          },
        ],
      },
      {
        heading: 'What it is checked against now',
        body:
          'Five properties, because the round trip alone would have passed on plaintext. The fallback is gone as well: an upload that cannot be encrypted is now refused and the temporary file deleted.',
        figure: {
          kind: 'sides',
          caption: 'The last two are the entire point of GCM over plain AES, and neither could have passed before.',
          heads: ['The check', 'With no encryption', 'Now'],
          tones: [null, null, 'good'],
          rows: [
            ['A file round trip matches', 'passes', 'passes'],
            ['A text round trip matches', 'passes', 'passes'],
            ['The bytes on disk are not the plaintext', FAILS, 'passes'],
            ['A single flipped byte in the ciphertext is rejected', FAILS, 'passes'],
            ['Decryption with the wrong key is rejected', FAILS, 'passes'],
          ],
        },
        note:
          'Failing loudly costs an upload. Succeeding quietly costs the guarantee, and the user cannot tell which they got.',
        detail: [
          {
            heading: 'The five, and the fallback',
            body:
              'Five properties, because the round trip alone would have passed on plaintext. The file and text round trips match. The bytes on disk are not the plaintext. A single flipped byte in the ciphertext is rejected. Decryption with the wrong key is rejected. Those last two are the entire point of GCM over plain AES, and neither could have passed before. The fallback is gone as well: an upload that cannot be encrypted is now refused and the temporary file deleted, because a tool whose whole premise is secure sharing must not silently downgrade the one guarantee it makes. Failing loudly costs an upload. Succeeding quietly costs the guarantee, and the user cannot tell which they got.',
          },
        ],
      },
      {
        heading: 'Two features this page used to claim, and a published secret',
        body:
          'Having found the encryption never ran, I audited the rest of the server the same way rather than assuming the first stone was the only loose one.',
        points: [
          'Share links with an expiry looked complete, but the controller file was empty and no route registered it.',
          'TOTP two-factor: the model has the fields, the implementation exists, and no route ever reaches it.',
          'The JWT secret fell back to a hard-coded string, so a deployment missing that variable signed its tokens with a key published in a public repository. There is no default now.',
          'Public files threw instead of downloading. That one failed closed, so nothing was exposed.',
        ],
        note:
          'Share links have since been built, and so have bulk operations. Two-factor and password reset have not been, and stay off this page until they are.',
        detail: [
          {
            heading: 'Two features wired to nothing',
            body:
              'Having found the encryption never ran, I audited the rest of the server the same way rather than assuming the first stone was the only loose one. Two features this page advertised were not wired to anything. Share links with an expiry: the logic existed in utils/fileSharing.js and looked complete, but its controller file was empty, no route registered it, and the function that enforces expiry, passwords, download limits and email allowlists was called by nothing. TOTP two-factor: the user model has the fields and the methods, utils/twoFactor.js has the implementation, and no route ever reaches it.',
          },
          {
            heading: 'A secret with a fallback',
            body:
              'Two other things were worth fixing rather than describing. The JWT secret had a fallback — process.env.JWT_SECRET or a hard-coded string, written three times — which means any deployment missing that variable signs its tokens with a key published in a public repository, and forging an administrator token becomes copy and paste. There is no default now; a missing, short or placeholder secret stops the process at startup.',
          },
          {
            heading: 'Public files, and what has been built since',
            body:
              'And the access check called userId.toString() before testing whether a file was public, while the download route allows unauthenticated requests, so public files threw instead of downloading. That one failed closed, so nothing was exposed. It simply did not work, and nothing said so. Share links have since been built, and so have bulk operations, which were a third thing written and unreachable — both are described below. Two-factor and password reset have not been, and stay off this page until they are.',
          },
        ],
      },
      {
        heading: 'Building the half that was missing',
        body:
          'Writing the controller was the easy part. Reading the rules it would call was not, because none of them had ever run, and four of them did not hold.',
        points: [
          'Any signed-in account could mint a public, unauthenticated download URL for any file in the system.',
          'A link restricted to one named recipient opened for anybody who simply did not supply an address.',
          'The download cap read the count, added one and wrote it back, which loses every race it enters.',
          'The list of your share links returned an empty array unconditionally.',
        ],
        detail: [
          {
            heading: 'Ownership, and the email check',
            body:
              'Writing the controller was the easy part. Reading the rules it would call was not, because none of them had ever run — and four of them did not hold. generateShareLink never checked ownership, and File.findById returns any document to anyone who knows its id, so any signed-in account could mint a public, unauthenticated download URL for any file in the system. The email restriction read `if (allowedEmails.length > 0 && userEmail)`, so omitting the email skipped the check entirely: a link restricted to one named recipient opened for anybody who simply did not supply an address. The check existed, ran, and permitted exactly what it forbade.',
          },
          {
            heading: 'The download cap, and the empty list',
            body:
              'The download cap read the count, added one and wrote it back, which loses every race it enters — and a share link is a URL, so two people opening it at once is the normal case rather than the exotic one. And getUserShareLinks returned an empty array unconditionally behind a comment calling it a placeholder, so a page listing your links would have looked identical to having never shared anything.',
          },
        ],
      },
      {
        heading: 'A zero is not evidence, and neither is a passing suite',
        body:
          'Sixty-six tests now cover this, against a real Redis rather than a stub. I checked that they were worth having by reverting each fix and confirming the corresponding test failed. Then the tests missed something anyway, and the way they missed it is the point.',
        points: [
          'A mistyped share password produced a dead end on the live site instead of a second attempt.',
          'The password check worked correctly. The logger destroyed that answer on its way out and logged nothing about having done so.',
          'My suite could not see it because I had mocked the logger as an empty function, which accepts any arguments at all.',
        ],
        figure: {
          kind: 'bars',
          caption: 'Each fix was also reverted, to confirm that its own test failed.',
          of: 22,
          rows: [
            { title: 'The HTTP suite', count: 22, words: 'passing', tone: 'good' },
            { title: 'With the routes removed', count: 3, words: 'passing', tone: 'warn' },
          ],
        },
        note:
          'A test double more forgiving than the thing it replaces does not test that thing.',
        detail: [
          {
            heading: 'Tests that were seen to fail',
            body:
              'Sixty-six tests now cover this, against a real Redis rather than a stub — a stub would agree with whatever I believed about INCR and expiry, which is the assumption under test. I checked that they were worth having by reverting each fix and confirming the corresponding test failed, and the HTTP suite drops from twenty-two passing to three if the routes are removed.',
          },
          {
            heading: 'What they missed anyway',
            body:
              'Then the tests missed something anyway, and the way they missed it is the point. A mistyped share password produced a dead end on the live site instead of a second attempt. The cause was in the logger: logError(message, error) read error.message unconditionally, and eleven call sites pass only a message. Seven of those are the refusal paths in validateShareLink, each inside a try, so the throw was caught by the function\'s own handler and flattened into a generic failure. The password check worked correctly and said "invalid password, ask again"; the logger destroyed that answer on its way out and logged nothing about having done so. My suite could not see it because I had mocked the logger as an empty function, which accepts any arguments at all. A test double more forgiving than the thing it replaces does not test that thing. Both mocks now assert the real signature and the logger is exercised unmocked.',
          },
        ],
      },
      {
        heading: 'The same shape, a third time',
        body:
          'Bulk download and bulk delete were the third feature here written and never connected: 248 lines of controller that the router did not import, and a working button in the client posting to a path that returned 404 every time it was pressed. Connecting it found three more bugs.',
        points: [
          'The query deciding which files you are allowed to put in the archive had both arguments the wrong way round. It would still have answered 200, with an empty zip.',
          'A require inside an ES module, where require does not exist: a ReferenceError thrown after the archive had already been built and written to disk.',
          'The reply handed the browser an absolute path on the server, and no URL it could actually fetch.',
        ],
        note:
          'Seventy-nine tests now, up from sixty-six, and each of these was confirmed to fail its test when put back.',
        detail: [
          {
            heading: 'Arguments the wrong way round',
            body:
              'Bulk download and bulk delete were the third feature here written and never connected: 248 lines of controller that the router did not import, and a working button in the client posting to a path that returned 404 every time it was pressed. Connecting it found three more bugs that nothing could have caught while it was unreachable, and the first is the one I would want a reviewer to notice. The controller called createBulkDownload(userId, fileIds) against a function declared as (fileIds, userId) — so the database query deciding which files you are allowed to put in the archive had both arguments the wrong way round. It would still have answered 200, with an empty zip, which is exactly the kind of failure that looks like a working feature. The test for it therefore asserts on what the inner function was called with rather than on the response, because the response cannot tell you.',
          },
          {
            heading: 'The other two',
            body:
              'The second: utils/bulkOperations.js called require(\'crypto\') twice, inside a file the package declares as an ES module, where require does not exist — a ReferenceError thrown after the archive had already been built and written to disk. The third: the reply handed the browser zipPath, an absolute path on the server, and no URL it could actually fetch, so the component pointed a download link at a field that was never sent. Seventy-nine tests now, up from sixty-six, and each of these was confirmed to fail its test when put back.',
          },
        ],
      },
      {
        heading: 'The deploy had been failing silently for fourteen months',
        body:
          'With the API working I went to look at the front end, and the deployed site turned out to be a build from fourteen months and twenty-one commits earlier. Every deployment since had failed at config validation, so the hosting dashboard showed no failures at all, just one very old success.',
        figure: {
          kind: 'chain',
          caption: 'The homepage returned 200 the entire time.',
          steps: [
            { title: 'One line in vercel.json', text: 'It referenced a Vercel Secret that Vercel had removed' },
            {
              title: 'Every deployment failed at config validation',
              text: 'Before a build container starts',
              tone: 'warn',
            },
            {
              title: 'A deployment rejected at validation never becomes a deployment',
              text: 'So the hosting dashboard showed no failures at all, just one very old success',
              tone: 'warn',
            },
            {
              title: 'The deployed site stayed a build from fourteen months and twenty-one commits earlier',
              tone: 'warn',
            },
          ],
        },
        note:
          'It is the same lesson as the encryption, one layer out: the check I would naturally run answered a question I was not asking.',
        detail: [
          {
            heading: 'No page for a link to land on',
            body:
              'With the API working I went to look at the front end and found there was no page for a share link to land on — the router\'s catch-all sent every one to the dashboard, which bounced to the login screen. The link worked; the destination did not exist. Building it turned up three more things, none of which were mine: the client called /sharing/create, a path the server has never had, so the share button had failed every time it was pressed since it was written; a stylesheet had an unclosed block inside a @keyframes rule, which fails the CSS parse and takes the whole bundle with it, so the client did not compile at all; and three unused variables broke the production build, because CI treats warnings as errors.',
          },
          {
            heading: 'Why nothing had deployed',
            body:
              'That last one explained the shape of everything. The deployed site was a build from fourteen months and twenty-one commits earlier. The cause was one line in vercel.json referencing a Vercel Secret that Vercel had removed, so every deployment failed at config validation — before a build container starts. A deployment rejected at validation never becomes a deployment, so the hosting dashboard showed no failures at all, just one very old success. The homepage returned 200 the entire time. It is the same lesson as the encryption, one layer out: the check I would naturally run answered a question I was not asking.',
          },
        ],
      },
    ],
    takeaway:
      'I audited this page expecting to delete a few soft percentages, and found that its flagship claim was not soft but false. The lesson is not that I should have tested the encryption, though I should have. It is that the code looked exactly like working encryption, the product behaved exactly like working encryption, and the only way to tell the difference was to encrypt a file and check that the bytes on disk were not the ones I put in. Every security feature has a version of that check, and it is never the one the feature makes convenient to run.',
  },
  {
    slug: 'moneyzold',
    projectId: 3,
    title: 'MoneyZold',
    tagline: 'A rebuild of CRED\'s interface, down to the curves. Everything behind it is a lie.',
    role: 'Solo: a study, not a product',
    stack: ['Flutter', 'Dart', 'GetX', 'flutter_neumorphic'],
    links: {
      code: 'https://github.com/yuvrajinbhakti/MoneyZold_Flutter',
    },
    headline: { metric: 2 },
    // Numbers a reader can check against the repository in under a minute,
    // including the two that are not flattering. A write-up about a study is
    // worth reading only if it is clear that it is one.
    metrics: [
      { value: '0', label: 'network calls: every screen is fed by a fake' },
      { value: '4s', label: 'the longest delay the fake API adds on purpose' },
      { value: '6', label: 'clippers and painters drawn by hand, in 4 files' },
      { value: '1', label: 'test, and it is the generated one' },
    ],
    sections: [
      {
        heading: 'What it actually is',
        body: 'A reimplementation of CRED\'s mobile interface in Flutter. The repository is called MoneyZold and the Dart package inside it is called cred, which is the more honest of the two names — every import in the project reads package:cred/. It is not a finance app and it does not track anything: there is no backend, no account, no persistence, and the two data models are a credit card and a home-screen advertisement. What it is, is an attempt to hit a commercial app\'s visual standard with nothing to hide behind, which is a specific and unglamorous skill that a to-do list does not exercise.',
      },
      {
        heading: 'The interesting part is the shapes',
        body: 'CRED\'s interface is built out of curves that no standard widget gives you, so four of the seven files in lib/core exist to draw them: WaveClipper, ShapeClipper, BottomBarClipper and RadialGradientMask. The wave is the one worth opening — a loop of ten quadratic Bézier segments, alternating their control points above and below the baseline to produce a scalloped edge that stretches with the widget rather than being a fixed image. That is the whole reason to build something like this. You can copy a layout from a screenshot; you cannot copy a path that has to be correct at every width.',
      },
      {
        heading: 'An API that lies on purpose',
        body: 'lib/data/api/FakeApisImpl.dart returns its lists through Future.delayed — four seconds for the home advertisements, three for the cards. Reading it as a mistake is the wrong instinct. Loading states are the part of an interface that never gets built when the data is a local array, because there is no moment in which anything is missing: the skeletons, the spinners and the empty states all get skipped, and the app looks finished until it meets a real network. Putting the delay in first makes those screens compulsory. It is the same instinct as the latency slider on the ot-core playground, arrived at three years earlier and for a much smaller reason.',
      },
      {
        heading: 'Layered as though the backend existed',
        body: 'lib/ splits into core, data, models and ui, the data layer splits again into api, repo and fakedata, and every page carries a GetX binding that constructs its controller — CardsPageBinding, HomePageBinding, MoneyPageBinding and the rest. None of that structure is load-bearing for an app with two models and no server; it is there because swapping FakeApisImpl for something real should be a one-line change, and building the seam before you need it is the only time it is cheap. Whether that patience would have survived contact with an actual API is not something this repository can tell you, because it never got one.',
      },
      {
        heading: 'What it is not',
        body: 'Four commits, three of which edit the README, between March and July 2023, and nothing since. The Dart is pinned to an SDK older than null safety. The single file in test/ is the counter test Flutter generates when it scaffolds a project — it references a widget this app does not have and would fail if anyone ran it. Set against ot-core two write-ups away, which exists because I could not support a claim I had made, this one is here on different terms: it is an exercise in making something look right, kept because that is a real part of the job and because the clip paths are still the best thing in it.',
      },
    ],
    takeaway:
      'The habit worth keeping from this is the fake four-second delay. Everything else here is a 2023 study — but building the loading state before the loading exists is the only way it gets built at all, and I have been putting artificial latency in front of myself ever since.',
  },
  {
    slug: 'ot-core',
    projectId: 7,
    title: 'ot-core',
    tagline: 'I property-tested the algorithm I had already shipped, and 16% of concurrent edits diverged.',
    role: 'Solo, published to npm',
    stack: ['JavaScript', 'Node.js', 'Property testing', 'GitHub Actions', 'npm'],
    links: {
      // This used to be the npm page, carrying a `demoLabel` of "npm" so that
      // no button would say "Demo" and land somewhere you cannot demo
      // anything. There is a real one now: three clients, a server, and a
      // network you can break — so the label goes back to the truth and npm
      // moves to a slot of its own.
      demo: 'https://yuvrajinbhakti.github.io/ot-core/demo/',
      // The convergence property, running rather than described: two operations
      // transforming against each other, and a button that fuzzes a hundred
      // thousand random pairs live. It imports the library rather than
      // reimplementing it, which is the only reason its numbers are worth
      // anything.
      visualizer: 'https://yuvrajinbhakti.github.io/ot-core/visualizer/',
      package: 'https://www.npmjs.com/package/ot-core',
      code: 'https://github.com/yuvrajinbhakti/ot-core',
    },
    // The algorithm this library is, running in the browser. Same demo the
    // editor's write-up points at, because it is the same code.
    tryIt: {
      to: '/playground?example=operational-transform#code-playground',
      label: 'Run the algorithm',
    },
    // The correctness proof itself, on the home page: ten thousand random
    // concurrent pairs checked for convergence in the reader's own browser,
    // with a broken transform on the next button so the check can be seen to
    // fail. The card for this project links to it directly.
    proof: {
      to: '/#convergence-proof',
      label: 'Run the proof',
    },
    headline: { metric: 1, label: 'divergences across 920,000 checks' },
    metrics: [
      { value: '16.2%', label: 'of concurrent edits diverged, before' },
      { value: '0', label: 'divergences across 920,000 checks, after' },
      { value: '0', label: 'runtime dependencies' },
      { value: '11', label: 'bugs found, two of them where I had stopped looking' },
    ],
    sections: [
      {
        heading: 'The problem: two edits at the same moment',
        body: "Two people edit the same text at once. Each edit was written against the old text, so if each screen simply applies the other person's edit as it arrives, the two screens end up different.",
        figure: 'collide',
      },
      {
        heading: 'The fix: shift the edit before applying it',
        body: 'Before applying the other person\'s edit, shift it to account for your own. Here their delete moves from position 4 to position 8, because you added four characters in front of it. Either order must end on the same text. That rule is called TP1, and it is the whole guarantee.',
        figure: 'diamond',
      },
      {
        heading: 'A server decides the order',
        body: 'Pairs are not enough. With three people and no server, the same three edits can arrive in six different orders and end as two different documents. So every edit goes through one server, which puts them in one order. A client sends one edit at a time and holds the rest until the server answers.',
        figure: 'order',
        detail: [
          {
            heading: 'What a server is actually for',
            body: 'The README used to say peer-to-peer "needs a side per originating peer", which implies a careful tie-break is enough. It is not. Convergence over a pair is TP1; convergence when different participants transform in different orders is TP2, which this model does not have and almost no operational transform does. An exhaustive search found the smallest counterexample there is — a two-character document, three edits — where six peers receiving the same three edits in the six possible orders land on two different documents, at a rate of about 3.6% across random triples. Impose one order and it is zero across 200,000. That is now asserted as a test rather than described as a caveat: a limitation somebody can trip over in production should fail the build if it ever changes.',
          },
          {
            heading: 'The line in the README that was wrong',
            body: 'Every test above checks a pair of operations. Nobody runs a pair — they run several people against a server, and it is not obvious that a property about two edits survives five clients, twenty rounds and acknowledgements arriving late. So I built the session as a simulation: 20,000 of them, all converging, and at every acknowledgement the client\'s own rebase of its pending edit has to equal the server\'s. That last assertion is the invariant the whole protocol rests on, and nothing had ever checked it. Writing the simulation wrong twice first is what made it worth having — both times it looked like the library was broken, and both times the bug was in my model of the protocol.',
          },
        ],
      },
      {
        heading: 'What the first real test found',
        body: 'I had load-tested the editor to 1,000 clients and believed it worked. A load test shows that the server keeps up, not that the answer is right. So I generated 20,000 random pairs of edits and ran each pair in both orders. 16.2% ended in two different documents. Three bugs, a few lines each:',
        points: [
          'Two inserts at the same position had no tie-break.',
          'Two overlapping deletes counted some characters twice.',
          'An insert inside text being deleted survived on one screen only.',
        ],
        figure: 'pairs',
        detail: [
          {
            heading: 'The claim I could not actually support',
            body: 'The write-up for the collaborative editor used to say, as a plain statement of fact, that two people can type in the same place and both edits survive with every client ending at the same result. It says something rather different now. I had load-tested it to 1,000 concurrent clients at 75ms P95 and it held, so I believed it. What I had never done was check the one thing Operational Transform exists to guarantee — and load testing cannot check it, because a load test measures whether the server keeps up, not whether the answer is right.',
          },
          {
            heading: 'What a property test found',
            body: 'The guarantee has a name, TP1: for two operations written against the same document, applying yours then theirs must produce exactly what applying theirs then yours produces. That is checkable without knowing the right answer in advance — generate two random concurrent edits, run both orders, compare. Against short documents and a small alphabet, so that edits collide often, 16.2% of 20,000 pairs came back different. Two people editing at once were ending up with different documents, in every category of edit: delete against delete worst at 1,530 failures, then insert against insert, then the mixed cases.',
          },
          {
            heading: 'Three bugs',
            body: 'There was no tie-breaker. When two people insert at the same index something has to decide who goes first, and my transform returned both operations unchanged — so each client kept its own position and the result depended on which message arrived first. Delete against delete double-counted characters the other delete had already removed, on nested and partially overlapping ranges. And an insert landing inside a concurrently deleted range left the two sides disagreeing about whether the inserted text survived. Each one is a few lines. None of them would ever show up in manual testing, because they only fire when two edits genuinely overlap.',
          },
          {
            heading: 'Making the claim checkable',
            body: 'The fixed transform runs 920,000 fuzzed checks with zero divergences — short documents, long ones, and emoji, since positions count code points rather than UTF-16 units. Reviewing my own suite then found a hole in it: the generator only ever inserted a single character, and a one-character insert shifts a position by one whether or not the code consulted its length, so the length arithmetic in three of four branches was barely exercised. CI runs the lot on Node 18, 20 and 22 — and caught a broken test script on the first push that nothing local would have shown. It also refuses to let a test skip: the six that need a real WebSocket skip themselves when the one devDependency is absent, which is right for a fresh clone and wrong on CI, where a suite quietly ceasing to test what it was written for is worse than one that is simply missing.',
          },
        ],
      },
      {
        heading: 'A zero you can check',
        body: 'Zero failures proves little on its own, because a broken test also reports zero. So the test ships inside the package and can be pointed at any transform. On the same 100,000 pairs, ot-core gets none wrong. A transform that does nothing gets 46,990 wrong.',
        figure: 'control',
        detail: [
          {
            heading: 'A zero that can be checked',
            body:
              'Zero divergences across a fuzz run is a weak thing to put on a page, because a broken harness reports zero too and the two are indistinguishable from outside. Anyone reading it has to take my word that the check could have failed. So the fuzzer moved out of the test suite into the published package as ot-core/fuzz, and it takes the transform under test as an argument — which means it can be pointed at a transform that is definitely wrong. Same pairs, same seed, same runner: this library returns 0 divergences in 100,000 pairs, and a transform that simply returns each operation unchanged returns 46,990. Forty-seven per cent. That second number is what makes the first one worth reading, and it is the one I would want to see on somebody else\'s page. There is a visualiser too, linked above: two operations transforming against each other with the inserted and deleted spans marked, and a button that runs either fuzzer in your browser. It imports the library rather than carrying its own copy, so nothing on it is a figure I typed. Building it found one more bug, in my own code and in the usual place — the run handler yielded through requestAnimationFrame before starting, and requestAnimationFrame does not fire at all in a hidden tab, so a run started in one would sit on "Running…" forever. I found it because the preview pane happened to be hidden.',
          },
        ],
      },
      {
        heading: 'Where the other bugs were',
        body: 'Eleven bugs so far. Three were in the transform. The other eight were in the code around it, and each needed a different kind of test to show up.',
        figure: 'layers',
        note: 'The type declarations had three more errors, found by running the TypeScript compiler over the public API.',
        detail: [
          {
            heading: 'Building the demo found two more bugs',
            body: 'The playground is three real clients and a real server over a wire whose latency, jitter, duplicate rate and connection failures are all sliders. It exists to make the argument in one click — the same three concurrent edits converge with a server and land on two different documents without one — and it paid for itself twice before that. The room was acknowledging the author before broadcasting to everyone else, and because the author releases its next buffered edit the instant it is acknowledged, that edit reached the server and went out first: every other client saw revision N+1 arrive before N and discarded N as a duplicate. One operation lost per collision, silently, in code that had passed 55,000 simulated sessions. The other was that the room dropped history the moment somebody left, so a client whose socket died came back to be told it was too far behind and was resynced from a snapshot that quietly threw away everything it had typed offline. Both are the kind of thing you only find by running the thing rather than testing it.',
          },
          {
            heading: 'And then a real socket found three more',
            body: 'Every test to that point drove a socket I had written, and mine were synchronous. A real one delivers on a later turn of the event loop, hands the server a Buffer where a browser hands a string, and can close between a write and its delivery — none of which anything had exercised. Six tests against an actual WebSocket server found three bugs in code that had already survived 55,000 simulated sessions. The room forgot a client when its socket closed, discarding the sequence number used to recognise a resend at the exact moment it was about to matter, so the client came back, resent, and the text was inserted twice. A client applied its own operation when it arrived as history on a rejoin, because the path that handled that correctly was the one taking an explicit array, not the one where the same operations arrive as messages. And an acknowledgement could advance a client past operations it had never seen, after which its next buffered edit was sent claiming a baseline it never had and the server rebased it from the wrong place — one character, one position early, and nothing complained.',
          },
          {
            heading: 'What that pattern is actually telling me',
            body: 'Nine bugs now, and after the first three not one of them in the transform function. Every later one lived in the layer above it: the state machine, the fan-out, the reconnect. The algebra was the part I was afraid of and the part that turned out to be provable, because a property test can generate a million cases and check each one against a law. The protocol around it has no such law — its correctness is a story about timing, and the only way to check a story about timing is to build the thing that has the timing. Each layer needed a harness the layer below could not provide: property tests for the pair, simulated sessions for the protocol, a playground for the fan-out, a real socket for everything asynchronous. I keep expecting to be finished and keep finding the next harness.',
          },
          {
            heading: 'Then I went looking in the one place I had stopped suspecting',
            body:
              'Having said nine times that the bugs live above the algebra, I pointed hostile input at the algebra itself — not random operations, which the fuzzer already covers, but malformed ones: a missing type, a string where an object belongs, a position that is not a number. Two of the four primitives failed. `apply` dispatched on `if (type === \'insert\')` and fell through to delete for everything else, so an operation with a typo\'d type silently removed text rather than being refused. `transform` guards each of its branches on a type comparison and has no final else, so a malformed operand matched nothing, fell through to arithmetic against undefined, and produced an operation with a NaN position — which `apply` then clamped to zero, landing the text in the wrong place instead of erroring. Neither was reachable over the wire: the server validates messages on arrival and again after rebasing. What was reachable is somebody using this library and building an operation by hand. The strict reading of the earlier claim survives — neither bug is in the transform arithmetic, which is still the part a property test proved and kept proved. But "the algebra is the safe part" had quietly become "the algebra\'s files are the safe part", and those are not the same sentence. The correct version is narrower: the maths was provable and got proved; the argument handling around it is ordinary code and was never checked at all.',
          },
          {
            heading: 'The types were a claim with nothing pointed at it',
            body:
              'Every type declaration in the package is hand-written, and nothing had ever compared them to the JavaScript — which is this project\'s own subject, one layer further down, sitting in the repository for months. So I wrote a file that imports the entire public API through the package\'s own subpath exports and ran the TypeScript compiler over it. Three real bugs in the first run. One module imported a type from a file that does not export it, which is a hard compile error for anyone importing that entry point and had been shipping for weeks. One function was declared as returning a whole union when it only ever returns a single variant, so every caller had to narrow to reach fields that are always present. And the option that makes the fuzzer able to prove it can fail — the feature I had published the week before and written a section of this page about — had no type at all, so it could not be called from TypeScript. I shipped the runtime and forgot the declaration, and nothing anywhere would have told me. `npm test` runs the compiler now, and reverting any of the three makes it fail. The declarations are checkable rather than hopeful.',
          },
        ],
      },
      {
        heading: 'One limit, written down',
        body: 'If you type inside text that someone else is deleting at that moment, your character is dropped. Keeping it needs a richer kind of operation, the kind Quill Delta and ShareDB use. I kept the simple model and documented the limit.',
        figure: 'limit',
        detail: [
          {
            heading: 'The trade-off I could not engineer away',
            body: 'Fixing the third bug forced a choice. If you type into text somebody else is deleting at that exact moment, preserving your character would require splitting their delete into two pieces around it — and an operation in this model is one position and one length, which cannot express that. The alternative is to model operations as sequences of retain, insert and delete components, the way Quill Delta and ShareDB do: strictly more capable, considerably more machinery. I kept the simple model, documented that the character is dropped, and said why. An honest limitation in the README is worth more than a subtle one in the code.',
          },
        ],
      },
      {
        heading: '846 downloads, and what that number is not',
        body: '785 of them came on the two days I published, when mirrors and security scanners fetch every new release. The three days after, with no release, brought 26, 24 and 11. That is a tail, not adoption, and I cannot say that any of them was a person.',
        figure: 'downloads',
        detail: [
          {
            heading: '785 downloads, and what that number is not',
            body:
              'ot-core was downloaded 785 times in its first two days from npm. That is the sentence I wanted to write, so it is the one I checked. Both spikes land on the days I published — 148 when 1.0.0 went up, 637 when four more versions followed. A number that moves only when I move it is not measuring demand; it is measuring me. What it measures is the mirrors, registry proxies and security scanners that fetch every new tarball within minutes of publication, which is why four releases in a day produced four times the traffic. I cannot prove that from outside, and I want to be exact about the limit: npm publishes totals, not user agents, so nobody outside npm can separate a person from a scanner.',
          },
          {
            heading: 'The test I set, and what it returned',
            body:
              'This page used to end that section by naming the thing that would count as evidence: a download on a day I did not publish. Three of them have happened since — 26, then 24, then 11 — so the honest thing is to report the answer rather than leave the question standing. It is not the answer I was hoping for. Three consecutive days of traffic with no release behind it is a real baseline and not nothing, but the shape is a decay curve: each day smaller than the last, trailing off from a publish burst the way a cache tail does. Adoption does not decay from day one. I had written the test as though it had a yes or a no in it. It came back with neither, which is its own lesson about picking a threshold before you know what the data looks like. The number now stands at 846 and I still cannot tell you that any of them was a person.',
          },
        ],
      },
    ],
    takeaway:
      'The gap between "it works" and "I can show you it works" was the whole project. The algorithm was 85% right, which is the most dangerous kind of wrong: good enough that every test I knew how to run came back green. Every layer needed a test the layer below could not provide.',
  },
  // The background of this site, written up like the projects are — because
  // it is the most technically involved thing on the page and, until this
  // existed, the only remarkable claim here with no write-up behind it. It has
  // no projectId: it is not a repository of its own, it is this one.
  {
    slug: 'the-sky',
    title: 'The sky behind this page',
    tagline:
      'A real star catalogue, projected for Chandigarh at the hour the page is showing. Scroll, and the night runs to sunrise.',
    role: 'Solo: the background of this site',
    stack: ['Canvas 2D', 'Astronomical reduction', 'd3-celestial catalogue', 'Meeus, ch. 25 and 47', 'React'],
    links: {
      code: 'https://github.com/yuvrajinbhakti/yuvraj-portfolio-reimagined',
    },
    tryIt: {
      to: '/',
      label: 'Watch the night run',
    },
    metrics: [
      { value: '5,044', label: 'stars, every one from the catalogue, none invented' },
      { value: '0', label: 'network requests: the sky is computed in the page' },
      // Was "222 — stars that landed on the wrong side of the sky, before the
      // fix". The other three metrics say what the sky is; that one was a
      // defect count with no after-number beside it, so it read as a bug tally
      // rather than a result. ot-core's "16.2% diverged / 0 after" works
      // because it is a pair — this had no pair. The story keeps its place in
      // "Four bugs the sky told me about", where it has the narrative that
      // makes it worth telling.
      { value: '519', label: 'stars bright enough to name: point at one and it names itself' },
      { value: '27.34d', label: 'the sidereal month the moon model reproduces. True value: 27.32' },
    ],
    sections: [
      {
        heading: 'What it is',
        body:
          'Every star drawn behind this page is a real star, at the position it actually occupies over Chandigarh at the hour the page is showing. The top of the page is sunset tonight. The bottom is the next sunrise. Scrolling moves the clock between them.',
        points: [
          '5,044 stars down to magnitude 6.0, which is the naked-eye limit under a dark sky.',
          'Brightness comes from the magnitude and colour from the B–V index, so Betelgeuse is orange and Rigel is blue-white because that is what they are.',
          '519 of them carry a name: point at one and the page tells you which star you are looking at and which constellation it belongs to.',
        ],
        detail: [
          {
            heading: 'The catalogue',
            body:
              'Every star drawn behind this page is a real star, at the position it actually occupies over Chandigarh at the hour the page is showing. The catalogue is the one d3-celestial packages from the standard astronomical sources — 5,044 stars down to magnitude 6.0, which is the naked-eye limit under a dark sky — with right ascension, declination, visual magnitude and B–V colour index for each. Brightness on screen comes from the magnitude; colour from the B–V index, so Betelgeuse is orange and Rigel is blue-white because that is what they are, not because a palette said so. Five hundred and nineteen of them, the ones brighter than magnitude 4, carry a name: point at one and the page tells you which star you are looking at and which constellation it belongs to.',
          },
          {
            heading: 'The night, by scrolling',
            body:
              'The top of the page is sunset tonight. The bottom is the next sunrise. Scrolling moves the clock between them, and the sky turns, the moon crosses at its real phase, the constellations drift, and the horizon in the east begins to warm — because that is what the sky over Chandigarh does between those two hours.',
          },
        ],
      },
      {
        heading: 'How a dot becomes a star',
        body:
          'A catalogue gives a star\'s position in coordinates fixed to the sky, not to any place on Earth. Getting from there to a pixel is one pass of spherical trigonometry per star, and it is not done sixty times a second.',
        figure: {
          kind: 'chain',
          caption: 'Cached, and recomputed only when the clock has moved more than twenty seconds or the camera has turned more than a quarter of a degree.',
          steps: [
            { title: 'The catalogue', text: 'Right ascension and declination: coordinates fixed to the sky' },
            { title: 'Local sidereal time', text: 'From the Julian Date and the observer\'s longitude' },
            { title: 'Altitude and azimuth', text: 'How high, and in which compass direction, from Chandigarh' },
            {
              title: 'A stereographic projection',
              text: 'The one a planisphere uses, chosen because it keeps circles as circles',
            },
            { title: 'A sprite on the canvas', text: 'Pre-rendered, chosen by magnitude and colour', tone: 'good' },
          ],
        },
        detail: [
          {
            heading: 'From the catalogue to the canvas',
            body:
              'A catalogue gives a star\'s position as right ascension and declination — coordinates fixed to the sky, not to any place on Earth. To know where it appears from Chandigarh at a given moment you need the local sidereal time, which comes from the Julian Date and the observer\'s longitude, and then a rotation into altitude and azimuth: how high, and in which compass direction. That is one pass of spherical trigonometry per star. The page then points a camera at a bearing and a tilt, and projects each star stereographically onto the canvas — the same projection a planisphere uses, chosen because it keeps circles as circles, so the figures do not shear at the edges.',
          },
          {
            heading: 'Why it is not the expensive part',
            body:
              'Doing that for 5,044 stars sixty times a second would be the most expensive thing on the page, so it is not done sixty times a second. The sky turns fifteen degrees an hour; between two frames that is four ten-thousandths of a degree. The projection is cached and recomputed only when the clock has moved more than twenty seconds or the camera has turned more than a quarter of a degree. Each star is drawn as a pre-rendered sprite chosen by magnitude and colour, so a frame is a few thousand image blits and no trigonometry at all.',
          },
        ],
      },
      {
        heading: 'The sun, the moon and the hour',
        body:
          'The sun is not drawn from a clock. Its position is computed, which is what gives the page the real moments of the night, and those moments are what the scroll is mapped onto. A reader is always looking at a sky that will actually exist at some hour tonight.',
        points: [
          'The moon is drawn at its true phase, with the terminator as the ellipse it really is rather than a circle offset sideways.',
          'Sunrise is not assumed to be due east. It wanders about twenty-eight degrees either side across the year, and the camera pans to wherever it actually is.',
        ],
        figure: 'night',
        detail: [
          {
            heading: 'The sun, and the twilights',
            body:
              'The sun is not drawn from a clock; its position comes from the reduction in chapter 25 of Meeus\'s Astronomical Algorithms, which is what gives the page the real moments of the night — sunset, then civil, nautical and astronomical dusk as the sun passes six, twelve and eighteen degrees below the horizon, the deepest point, and the three dawns in reverse order to sunrise. Those moments are what the scroll is mapped onto: the twilight bands fall at fixed depths of the page, and the time between them is interpolated, so a reader is always looking at a sky that will actually exist at some hour tonight.',
          },
          {
            heading: 'The moon, and where the sun comes up',
            body:
              'The moon uses a truncated form of the ELP theory from chapter 47 — enough terms for the position and the phase to be right to the eye, not enough for an almanac. It is drawn at its true phase, with the terminator as the ellipse it really is rather than a circle offset sideways, and it sets or rises where the model says it does. Sunrise itself is not assumed to be due east: it is only due east at the equinoxes and wanders about twenty-eight degrees either side across the year, and the camera pans to wherever it actually is.',
          },
        ],
      },
      {
        heading: 'Where it is stylised, and says so',
        body:
          'Three things are deliberately not true to scale, and it is worth being exact about which.',
        figure: {
          kind: 'sides',
          caption: 'The positions are not stylised. The magnitudes are not. The colours are not.',
          heads: ['Not true to scale', 'Because'],
          rows: [
            [
              'The sun at twenty times its angular size, the moon at nine',
              'At true scale each is half a degree across: a dot on a 1440-pixel-wide sky',
            ],
            [
              'The exposure, which is authored',
              'A real camera would blow out the whole sky long before the sun cleared the horizon',
            ],
            [
              'The horizon, dropped by twenty-six degrees',
              'So that more sky than ground fits on a screen that is wider than it is tall',
            ],
          ],
        },
        note:
          'The caption under the hero says "tonight" rather than "now" once the scroll has moved the sky away from the wall clock, because a page whose argument is that its claims can be checked cannot have a label that disagrees with the thing it labels.',
        detail: [
          {
            heading: 'The three, exactly',
            body:
              'Three things are deliberately not true to scale, and it is worth being exact about which. The sun is drawn at twenty times its angular size and the moon at nine, because at true scale each is half a degree across — a dot on a 1440-pixel-wide sky — and a sunrise with a dot in it reads as a bug. The exposure is authored: a real camera would blow out the whole sky long before the sun cleared the horizon, and a real eye adapts continuously, so the brightening curve is a hand-drawn compromise between the two that keeps the stars visible through nautical twilight and lets them go as the sky brightens, which is the order they actually go in. And the horizon is dropped by twenty-six degrees so that more sky than ground fits on a screen that is wider than it is tall.',
          },
          {
            heading: 'What is not stylised',
            body:
              'The positions are not stylised. The magnitudes are not. The colours are not. The caption under the hero says "tonight" rather than "now" once the scroll has moved the sky away from the wall clock, because a page whose argument is that its claims can be checked cannot have a label that disagrees with the thing it labels.',
          },
        ],
      },
      {
        heading: 'Four bugs the sky told me about',
        body:
          'The sky is a system whose failures look like a working sky. The only test that catches them is a person, or an instrument, that knows what the sky is supposed to look like.',
        points: [
          'The constellations were mirror images: a handedness error, one line, and every star was reflected across the view axis.',
          '222 stars wrapped past the end of a sixteen-bit integer and were drawn on the opposite side of the sky, silently, for weeks.',
          'The clock appeared to freeze while I was measuring it, in a tab that was not visible. I nearly shipped a fix for a fault that did not exist.',
          'A moon has two orientations and I had collapsed them into one. Over a night the real crescent tips from standing on its end to lying on its back. Mine did not move.',
        ],
        detail: [
          {
            heading: 'Mirrored constellations',
            body:
              'The constellations were mirror images. Orion was there, recognisable, and wrong — the belt ran the wrong way. The camera basis was built from up-cross-forward where it needed forward-cross-up; a handedness error, one line, and every star was reflected across the view axis. Nothing crashed, nothing was off-screen, and no test I had would have caught it, because a mirrored sky has exactly as many stars in exactly as bright a distribution as a real one. A person who knows the sky caught it in a second.',
          },
          {
            heading: 'Stars on the wrong side',
            body:
              'The second bug was in the data. Right ascension in hundredths of a degree runs to 36,000, and the catalogue was packed as sixteen-bit integers, which stop at 32,767. Two hundred and twenty-two stars near the end of the range wrapped negative and were drawn on the opposite side of the sky, silently, for weeks.',
          },
          {
            heading: 'A fault that did not exist',
            body:
              'The third was not a bug at all, and cost the most time. The sky\'s clock appeared to freeze while I was measuring it — until I noticed I was measuring a tab that was not visible, where browsers suspend animation frames entirely. I nearly shipped a fix for a fault that did not exist.',
          },
          {
            heading: 'The moon that did not tip',
            body:
              'The fourth I found by going back to the moon on purpose, months later, and asking what it was actually drawing. A moon has two orientations and I had collapsed them into one. The terminator is placed by where the sun is — the lit limb points at it, at a position angle that moves through the month. The surface is placed by where the observer is: the moon\'s north pole appears tilted by the parallactic angle, which is the difference between up on the sky and up for someone standing in Chandigarh, and it swings about ninety-six degrees over a single night. The drawing had neither. It put the lit limb on the right whenever the moon was waxing and held the terminator vertical at every hour. Over one night the true lit limb rotates from sixty-five degrees round the disc to a hundred and sixty-two — the crescent tipping from standing on its end to lying on its back, which is the thing everybody has seen and nobody can name. Mine did not move. The lesson from all four is the same one: the sky is a system whose failures look like a working sky, and the only test that catches them is a person, or an instrument, that knows what the sky is supposed to look like.',
          },
        ],
      },
      {
        heading: 'What I could not check',
        body:
          'The honest limit of this page is that I have not compared it against an ephemeris. What is here instead is structural: the things a correct moon model must reproduce regardless of date.',
        figure: {
          kind: 'sides',
          caption: 'Consistent with the model being right. Not the same as checking tonight\'s moon against tonight\'s almanac.',
          heads: ['What it must reproduce', 'This model', 'The real moon'],
          rows: [
            ['Sidereal month', '27.34 days', '27.32'],
            ['Draconic month', '27.24 days', '27.21'],
            ['Synodic month', '29.52 days', '29.53'],
            ['Distance', '356,900 to 406,100 km', '356,500 to 406,700'],
            ['Greatest ecliptic latitude', '5.31 degrees', '5.30'],
          ],
        },
        detail: [
          {
            heading: 'The check I threw away',
            body:
              'The honest limit of this page is that I have not compared it against an ephemeris. At one point I wrote down what I believed were JPL Horizons values for the moon and "verified" the model against them, and then realised I had produced those numbers from memory — which is not verification, it is the appearance of it, and it is exactly the failure mode the rest of this site is built to avoid. So that comparison was thrown away, and what is here instead is structural: the things a correct moon model must reproduce regardless of date.',
          },
          {
            heading: 'What the model reproduces',
            body:
              'It gives a sidereal month of 27.34 days against a true 27.32, a draconic month of 27.24 against 27.21, a synodic month of 29.52 against 29.53, a distance that ranges from 356,900 to 406,100 kilometres against the real 356,500 to 406,700, and an ecliptic latitude that never exceeds 5.31 degrees against a real ceiling of 5.30. Those are consistent with the model being right and would be very hard to get from a model that was wrong. They are not the same as checking tonight\'s moon against tonight\'s almanac, and this page does not claim they are.',
          },
        ],
      },
      {
        heading: 'Check it yourself',
        body:
          'Every one of these is a claim that is either true or false, and none of them requires trusting me.',
        points: [
          'The caption at the bottom of the hero names the brightest star currently up and gives its altitude and compass direction: "Arcturus, 43° above the west", say. Open any sky app, set it to Chandigarh and to the hour the caption shows, and look for the same star in the same place.',
          'Point at any bright star on the page and it names itself; check the name.',
          'Look at the moon\'s phase and compare it to tonight\'s.',
          'Scroll to the bottom and note where the sun comes up; compare the direction to the sunrise azimuth for Chandigarh on today\'s date.',
        ],
        note:
          'That is the whole point of having built it this way rather than as a particle effect with a good palette, which is what it is indistinguishable from until you check.',
      },
    ],
    takeaway:
      'The sky was the most fun thing on this site to build and the hardest thing to know I had built correctly, because every failure produced something that looked like a sky. The mirrored constellations, the two hundred stars on the wrong side, the moon check I had invented — none of them announced themselves. What caught them was insisting that every claim have a route to being checked by someone who is not me, and then following the route. I would rather have a background a stranger can catch me out on than a prettier one nobody can.',
  },
];

/**
 * The DOM id for a section heading, derived from the heading text.
 *
 * Lives here rather than in either of the two places that need it — the case
 * study page, which writes the ids, and the command palette, which links to
 * them — because an anchor is only worth having if both halves agree on it.
 * Two independent slugify functions is exactly how you end up shipping a
 * "Jump to section" result that lands at the top of the page.
 *
 * Headings are authored in this file, so this only has to handle the prose that
 * appears above: no transliteration, no collision suffixes. A duplicate heading
 * within one study would produce a duplicate id, which is invalid HTML and
 * would be visible immediately in the outline.
 */
export const sectionId = (heading) =>
  `s-${heading
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}`;

/**
 * What a section says at a glance: its paragraph, its points and its note.
 * The reading time counts these.
 */
export const sectionSummary = (section) =>
  [section.body, ...(section.points ?? []), section.note].filter(Boolean).join(' ');

/** Every word of a section, including what is folded under "More detail". */
export const sectionText = (section) =>
  [sectionSummary(section), ...(section.detail ?? []).flatMap((part) => [part.heading, part.body])].join(' ');

export const getCaseStudy = (slug) => caseStudies.find((c) => c.slug === slug);

export const caseStudyForProject = (projectId) =>
  caseStudies.find((c) => c.projectId === projectId);

/**
 * The one number a project card leads with.
 *
 * It points at an entry in `metrics` rather than repeating it, so the card and
 * the case study cannot come to disagree. `label` overrides the wording where
 * the tile's own leans on its neighbours — ot-core's ends ", after", which
 * answers the "before" beside it on the page and nothing at all on a card.
 */
export const headlineMetric = (study) => {
  if (!study?.headline) return null;
  const { metric, label } = study.headline;
  return { ...study.metrics[metric], ...(label && { label }) };
};

export default caseStudies;
