const sheets = [
  {
    id: "tp1",
    number: "01",
    title: "Source Control",
    short: "Git & history",
    accent: "#6d5bd0",
    tint: "#eeeafd",
    description: "Learn how Git records changes, why merges conflict, how to locate regressions, and why secrets and branch protection are security problems.",
    outcomes: ["Explain Git's three areas", "Resolve a merge conflict", "Use bisect correctly", "Treat secrets as incidents"],
    lessons: [
      {
        title: "Git's model: working tree, index, and history",
        kicker: "Foundation",
        summary: "Before memorizing commands, understand that Git is not a backup folder. It records snapshots and relationships between snapshots.",
        explain: [
          "The working tree is the files you can edit. The index, or staging area, is the set of changes selected for the next commit. The repository history stores committed snapshots and their parent links.",
          "A file can be untracked, modified, staged, or committed. `git status` tells you which state each file is in. A commit does not mean a file is on GitHub; it only means the snapshot exists locally.",
          "The identity configuration controls the author shown in commits. It is metadata, not authentication. Authentication to GitHub is handled separately."
        ],
        commands: [
          { code: 'git config --global user.name "Firstname Lastname"', why: "Sets the author name included in commits." },
          { code: 'git config --global user.email "you@univ-oran.dz"', why: "Sets the author email included in commits." },
          { code: "git config --global init.defaultBranch main", why: "Makes new repositories start on main by default." },
          { code: "git init", why: "Creates the .git repository metadata in the current folder." },
          { code: "cp -r /path/to/ctf-scoreboard/. .", why: "Copies the project including hidden files; the final /. matters." },
          { code: "git check-ignore -v .env data/scoreboard.db src/scoreboard/app.py", why: "Shows which ignore rule, if any, excludes each path." },
          { code: 'git add . && git commit -m "chore: import..."', why: "Stages all non-ignored files and creates the first snapshot." }
        ],
        output: "A normal import ends with a commit hash and message. `git check-ignore -v` prints a rule only for ignored paths. No output means the path is not ignored.",
        pitfalls: [
          "Using `cp -r .../*` skips hidden files such as `.gitignore` and `.env.example`.",
          "Adding `.env` to `.gitignore` does not remove it if Git already tracks it.",
          "A commit is local until it is pushed."
        ],
        takeaway: "Git has three important states: working tree, index, and history. Commands move changes between those states."
      },
      {
        title: "Merge conflicts: why Git stops",
        kicker: "Branches",
        summary: "A merge conflict is not a bug; it is Git refusing to invent the correct business decision.",
        explain: [
          "Branches are pointers to commits. When two branches change the same line from the same base, Git has two valid alternatives and cannot know which one the team wants.",
          "If changes touch different lines or different files, Git can usually merge automatically. Git compares hunks, not the meaning of the code.",
          "Conflict markers show the two candidates. The resolution must delete the markers and keep one coherent final result."
        ],
        commands: [
          { code: "git switch -c tune/lower", why: "Creates a branch from main and switches to it." },
          { code: "git commit -am \"balance(challenges): lower the-long-game to 450\"", why: "Commits the changed challenge value." },
          { code: "git switch main", why: "Returns to the main branch." },
          { code: "git commit -am \"balance(challenges): raise the-long-game to 600\"", why: "Creates the competing change on main." },
          { code: "git merge tune/lower", why: "Attempts to combine the branch. This is expected to conflict." },
          { code: "grep -c '<<<<<<<\\|>>>>>>>' data/challenges.yaml", why: "Checks that no conflict markers remain; the expected result is 0." },
          { code: "git add data/challenges.yaml && git commit --no-edit", why: "Stages the resolution and completes the merge commit." }
        ],
        output: "`git status` shows both modified and unmerged paths. After editing, `grep` must print 0. `git log --graph` shows the merge as a commit with two parents.",
        pitfalls: [
          "Deleting one side without understanding the feature can lose required behavior.",
          "Never commit conflict markers.",
          "A pre-commit hook can catch markers, but CI is safer because hooks can be bypassed."
        ],
        takeaway: "Git merges text changes; humans decide the intended result."
      },
      {
        title: "Bisect: binary search for the first bad commit",
        kicker: "Debugging",
        summary: "Bisect is a systematic way to find when a regression appeared, without checking every commit.",
        explain: [
          "You provide one known-good commit and one bad commit. Git checks a middle commit. If it is good, Git discards the earlier half; if bad, it discards the later half.",
          "The test script must return 0 for good and a non-zero status for bad. It must be deterministic and available in every tested commit.",
          "For 31 commits, the maximum number of checks is ceil(log2 31), which is 5. This is much faster than checking all 31."
        ],
        commands: [
          { code: "GOOD=$(git rev-parse HEAD)", why: "Saves the known-good commit hash." },
          { code: "git bisect start HEAD \"$GOOD\"", why: "Starts bisect with bad HEAD and good saved commit." },
          { code: "git bisect run /tmp/check.sh", why: "Automates the test at each selected commit." },
          { code: "git bisect reset", why: "Returns to the original branch and state." },
          { code: "git revert --no-edit <the-bad-commit>", why: "Adds a commit that reverses the bad change without rewriting history." }
        ],
        output: "Git prints the first bad commit and the number of steps. The lab observed 5 tests.",
        pitfalls: [
          "Putting the test script inside the repository means old commits may not contain it.",
          "A script that exits 127 is treated as bad, which can produce a false result.",
          "If commits are squashed, bisect identifies the squash commit but cannot identify the individual line inside it."
        ],
        takeaway: "Bisect is only as trustworthy as the test that labels each commit."
      },
      {
        title: "Secrets and history",
        kicker: "Security",
        summary: "Deleting a secret in a later commit does not remove it from history.",
        explain: [
          "A commit stores a full snapshot and the hash of its parent. The parent is not copied into the child; the child points to it. Deleting a file in the next commit leaves the previous commit reachable.",
          "Gitleaks can scan the current working tree or the Git history. The working-tree scan can return 0 while history still contains the secret.",
          "A real key must be considered compromised as soon as it is pushed. Revoke it before trying to rewrite history."
        ],
        commands: [
          { code: 'gitleaks dir . ; echo "working tree: exit=$?"', why: "Scans current files. The lab result was exit 0." },
          { code: 'gitleaks git -v . ; echo "history: exit=$?"', why: "Scans reachable history. The lab result was exit 1." },
          { code: "git checkout HEAD~1 -- src/scoreboard/config.py", why: "Restores the old version; this is a later commit, not history deletion." },
          { code: "git switch main && git branch -D scratch/secret", why: "Leaves the temporary branch after the exercise." }
        ],
        output: "The rule matched `aws-access-token`. Exit 1 means Gitleaks found a leak, not that the tool crashed.",
        pitfalls: [
          "Deleting the file from the latest commit does not delete the old commit.",
          "A secret scanner is a detection control, not a replacement for secret management.",
          "Never use a real credential in a lab."
        ],
        takeaway: "Response order: revoke/rotate, then clean history, then force-push only with team coordination."
      },
      {
        title: "Branch protection",
        kicker: "Team workflow",
        summary: "Protection is both a quality mechanism and a security boundary.",
        explain: [
          "A protected main branch requires pull requests, review, and passing checks before changes are merged. It also blocks force-pushes and deletion.",
          "This prevents one careless or compromised account from silently changing main. Review gives a second person a chance to notice a malicious or incorrect change.",
          "On a free GitHub account, branch protection for this exercise requires a public repository."
        ],
        commands: [
          { code: "git remote add origin <url> && git push -u origin main", why: "Adds GitHub as the remote and publishes main." },
          { code: "git switch -c feature/my-change", why: "Creates a branch for a reviewed change." }
        ],
        output: "The merge button stays unavailable until the required status check passes and the required approval exists.",
        pitfalls: [
          "Protection does not make every change correct; it creates a review gate.",
          "Administrators or bypass permissions can weaken the rule.",
          "A public repository is needed for free-plan branch protection in this lab."
        ],
        takeaway: "Protection is a control around who can change main and how evidence is created."
      }
    ],
    quiz: [
      ["Which command creates a repository in the current folder?", ["git init", "git clone", "git add", "git status"], 0, "git init creates .git metadata locally."],
      ["Why does `cp -r .../* .` omit hidden files?", ["The shell's * does not match names beginning with dot", "Git deletes them", "cp never copies files", "They are encrypted"], 0, "Shell globbing skips dotfiles unless explicitly included."],
      ["What happens if `.env` is already tracked?", ["A later ignore rule has no effect on it", "Git deletes it", "Git rotates the secret", "Git ignores the history"], 0, "Ignore rules apply mainly to untracked files."],
      ["Why did the two challenge changes conflict?", ["They changed the same line from the same base", "They were in different repositories", "The files were binary", "Git was offline"], 0, "Git cannot choose between 450 and 600."],
      ["How many bisect tests are needed for 31 commits?", ["5", "31", "10", "2"], 0, "ceil(log2 31) = 5."],
      ["What should a bisect test return for a bad commit?", ["A non-zero exit status", "Exit 0", "Nothing", "A merge commit"], 0, "The script must return non-zero for bad."],
      ["Which Gitleaks scan found the secret?", ["History scan", "Working-tree scan", "Neither", "The file listing"], 0, "The working tree was clean, but history contained it."],
      ["What comes first after a real key is pushed?", ["Revoke/rotate it", "Rewrite history", "Delete the branch", "Change .gitignore"], 0, "History cleanup cannot make a stolen key harmless."],
      ["What does branch protection make harder?", ["Direct unreviewed changes to main", "Creating a local branch", "Running tests", "Writing files"], 0, "It requires review and checks before merge."],
      ["Which check can run automatically for conflict markers?", ["Pre-commit hook or CI", "git status only", "git log only", "git checkout"], 0, "Both can detect markers, but CI is harder to bypass."]
    ]
  },
  {
    id: "tp2",
    number: "02",
    title: "Continuous Integration",
    short: "Pipelines & gates",
    accent: "#238a83",
    tint: "#e5f6f3",
    description: "Understand why CI runs before merge, why gates are ordered, how failures are diagnosed, and what branch protection can and cannot prevent.",
    outcomes: ["Read a workflow", "Explain gate order", "Interpret CI failures", "Distinguish direct and transitive dependencies"],
    lessons: [
      {
        title: "A pipeline is a sequence of decisions",
        kicker: "Workflow",
        summary: "CI turns an informal 'please check this' into repeatable automated evidence.",
        explain: [
          "A workflow is triggered by events. `pull_request` validates the proposed change before it enters main. `push` validates what has already reached the branch.",
          "The verify job uses a clean Ubuntu runner, checks out the repository, installs Python 3.12, installs dependencies, and runs gates.",
          "`if: ${{ !cancelled() }}` lets later gates run even when an earlier one failed. That is useful because one run can show all defects instead of stopping at the first."
        ],
        commands: [
          { code: "pip install -r requirements-dev.txt", why: "Installs test, lint, and audit tools." },
          { code: "pip install -e .", why: "Installs the project from the current checkout so src-layout imports work." },
          { code: "ruff check . && ruff format --check .", why: "Runs static linting and formatting checks." },
          { code: "python -m pytest -q --cov=src/scoreboard --cov-fail-under=70", why: "Runs tests and requires at least 70 percent coverage." },
          { code: "./gitleaks dir --redact --exit-code 1 .", why: "Scans repository files for secrets while redacting output." },
          { code: "pip-audit -r requirements.txt", why: "Checks Python dependencies against vulnerability advisories." }
        ],
        output: "A green verify job means every gate completed successfully. A failed gate names the stage; CI logs provide the exact error.",
        pitfalls: [
          "A push trigger does not provide the pre-merge review feedback of pull_request.",
          "Running tests first wastes time if lint can fail immediately.",
          "A green CI run proves the tested commit, not every future environment."
        ],
        takeaway: "CI is an automated evidence machine: it checks a specific commit in a clean, repeatable environment."
      },
      {
        title: "Why the gate order matters",
        kicker: "Efficiency",
        summary: "The cheapest gate should fail first. Expensive checks should not run when a simple check already proves the change is invalid.",
        explain: [
          "Lint is fast and catches syntax, formatting, and obvious static issues. Tests are slower and more valuable. Secret and dependency scans are separate security gates.",
          "If tests take 3 seconds, the savings are small. If tests take 20 minutes, running lint first can save a large amount of runner time and developer waiting.",
          "The pipeline should reveal multiple problems in one run, so `!cancelled()` is intentionally used on later gates."
        ],
        commands: [
          { code: "ruff check . && ruff format --check .", why: "Fast gate before tests." },
          { code: "python -m pytest -q --cov=src/scoreboard --cov-fail-under=70", why: "Behavior and coverage gate." }
        ],
        output: "If lint prints nothing and exits 0, the gate passes. A test failure includes a test name and traceback or assertion.",
        pitfalls: [
          "A pipeline with a bad order can waste resources without improving quality.",
          "A check that is not required in branch protection can still be skipped by a merge."
        ],
        takeaway: "Fail fast is about feedback speed and resource efficiency."
      },
      {
        title: "The editable install",
        kicker: "Python packaging",
        summary: "The project uses a src layout, so installation is part of making tests runnable.",
        explain: [
          "The package is under `src/scoreboard`, not in a top-level `scoreboard` folder. Python does not automatically search inside src.",
          "`pip install -e .` installs the project in editable mode using `pyproject.toml`. The tests can import the current source without copying it.",
          "The local `make install` target ran this command for the developer. The CI workflow repeats it in a clean environment."
        ],
        commands: [
          { code: "pip install -e .", why: "Installs the src-layout package for imports." },
          { code: "python -m pytest -q", why: "Runs tests after installation." }
        ],
        output: "Without the install, the observed error was `ModuleNotFoundError: No module named 'scoreboard'`.",
        pitfalls: [
          "Adding `src` to PYTHONPATH can be a workaround, but installation is the intended package behavior.",
          "A test passing locally may not prove CI is correct if local environment state is different."
        ],
        takeaway: "The install step is not housekeeping; it defines how the package becomes importable."
      },
      {
        title: "Diagnosing the hidden defects",
        kicker: "Log reading",
        summary: "The correct method is to read the pipeline log first, diagnose, commit the diagnosis, and only then inspect and fix the code.",
        explain: [
          "The test gate found one exception and one assertion. An exception means code raised an error before returning a result. An assertion means code ran but returned a value that did not match the expected value.",
          "The secret scan found committed credentials. The dependency audit found a vulnerable direct dependency.",
          "The application fix must change application code, not a test. The secret must be removed and the dependency change reversed."
        ],
        commands: [
          { code: "grep requests requirements.txt", why: "Shows that requests was explicitly declared." },
          { code: "pip-audit -r requirements.txt", why: "Reproduces the dependency audit." }
        ],
        output: "Unknown-team handling raised `AttributeError`. Tie-breaking failed with `AssertionError`. Gitleaks found 2 leaks. pip-audit found requests 2.31.0 with three advisories.",
        pitfalls: [
          "Do not diagnose from the diff before reading the log.",
          "Do not fix a failing test by weakening the test.",
          "A direct dependency is explicitly declared; a transitive dependency is pulled by another package."
        ],
        takeaway: "Each gate has a different evidence type: behavior, credentials, or dependency advisories."
      }
    ],
    quiz: [
      ["What does `pull_request` give that `push` does not?", ["Pre-merge validation of proposed changes", "A faster runner", "A production deployment", "A secret key"], 0, "Pull-request CI runs before merge."],
      ["Why run lint before tests?", ["It is cheap and catches simple failures early", "It creates the image", "It deletes secrets", "It changes the database"], 0, "Failing cheaply saves time and resources."],
      ["What does `if: !cancelled()` mean?", ["Later gates run after an earlier failure", "All jobs are cancelled", "The workflow never fails", "Only pull requests run"], 0, "It prevents a failed gate from stopping later diagnostics."],
      ["What error proves the src layout problem?", ["ModuleNotFoundError: No module named 'scoreboard'", "ImagePullBackOff", "Permission denied", "404"], 0, "The package was not installed."],
      ["Which command installs the project in editable mode?", ["pip install -e .", "pip-audit -r requirements.txt", "ruff check .", "git add ."], 0, "Editable install makes the src-layout package importable."],
      ["What does `git commit --no-verify` do?", ["Skips Git hooks", "Runs every hook twice", "Deletes the commit", "Pushes to main"], 0, "It bypasses local hooks."],
      ["Which failure is an exception?", ["test_an_unknown_team_is_not_found", "test_equal_points...", "Dependency audit", "Secret scan"], 0, "The code raised AttributeError."],
      ["Which failure is an assertion?", ["test_equal_points_are_broken...", "Unknown-team test", "Gitleaks", "pip-audit"], 0, "The program ran but returned the wrong ordering."],
      ["Is requests a direct or transitive dependency?", ["Direct", "Transitive", "System package", "Container binary"], 0, "It was explicitly listed in requirements.txt."],
      ["What is the purpose of branch protection?", ["Require review and passing checks before merge", "Make tests run locally", "Generate an SBOM", "Create a Docker image"], 0, "It creates an enforced merge gate."]
    ]
  },
  {
    id: "tp3",
    number: "03",
    title: "Containers",
    short: "Docker & hardening",
    accent: "#bf712e",
    tint: "#fff1e5",
    description: "Build an accurate mental model of images, layers, runtime privileges, signals, scanning, and publish pipelines.",
    outcomes: ["Read a Dockerfile", "Explain hardening options", "Interpret PID 1 behavior", "Compare scanners"],
    lessons: [
      {
        title: "Multi-stage Dockerfile",
        kicker: "Images",
        summary: "A Dockerfile describes how to construct an immutable filesystem and runtime configuration.",
        explain: [
          "The build stage creates a virtual environment and installs dependencies and the application. The runtime stage starts from a clean Python image and copies only the finished virtual environment.",
          "A stage is not a separate final image unless it is the selected final stage. `COPY --from=build` transfers only selected files.",
          "Docker caches each instruction. If requirements.txt is copied and installed before source, changing app.py does not reinstall all dependencies."
        ],
        commands: [
          { code: "docker build -t scoreboard:local .", why: "Builds the image using the Dockerfile in the current directory." },
          { code: "docker images --format '{{.Repository}}:{{.Tag}}\\t{{.Size}}'", why: "Lists repository, tag, and image size." },
          { code: "echo '# $(date +%s)' >> src/scoreboard/app.py", why: "Changes one byte of source to test cache behavior." },
          { code: "docker build -t scoreboard:local .", why: "Rebuilds and reveals which layers are cached." }
        ],
        output: "The lab image was 292 MB and python:3.12-slim was 205 MB. On the second build, dependency installation was cached.",
        pitfalls: [
          "COPY src before requirements causes dependency installation to rerun for source changes.",
          "The build stage's tools do not automatically appear in the runtime stage.",
          "A smaller image is not automatically secure, but fewer components reduce attack surface."
        ],
        takeaway: "Use stages to separate build-time tools from runtime content."
      },
      {
        title: "Least privilege at runtime",
        kicker: "Hardening",
        summary: "Container security is a set of limits: identity, filesystem, capabilities, privileges, resources, and storage.",
        explain: [
          "`USER 10001` makes the process non-root. `--read-only` prevents writes to the container filesystem. `--tmpfs /tmp` provides disposable memory-backed temporary storage.",
          "`--cap-drop ALL` removes Linux capabilities. `--security-opt no-new-privileges` prevents gaining more privilege through setuid or similar mechanisms.",
          "The application writes SQLite data, so `/app/data` needs writable storage. A named volume is managed by Docker and does not depend on host-folder ownership."
        ],
        commands: [
          { code: "docker run -d --name sb -p 8000:8000 -e ADMIN_TOKEN=dev --read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges --memory 256m --cpus 0.5 -v sbdata:/app/data scoreboard:local", why: "Runs the app with minimal permissions and resource limits." },
          { code: "docker exec sb id", why: "Shows the actual UID inside the container." },
          { code: "docker exec sb sh -c 'touch /app/x || echo \"root filesystem is read-only\"'", why: "Demonstrates that the root filesystem rejects writes." }
        ],
        output: "The process ran as UID 10001 and the write to `/app/x` failed because the root filesystem was read-only.",
        pitfalls: [
          "Read-only root filesystem does not make the entire container immutable; a mounted volume remains writable.",
          "A named volume is not automatically encrypted or backed up.",
          "Resource limits protect the host but do not replace application-level validation."
        ],
        takeaway: "Harden by denying unnecessary privileges and allowing only explicitly required writable paths."
      },
      {
        title: "PID 1 and graceful shutdown",
        kicker: "Signals",
        summary: "The first process in a container receives termination signals; it must forward or handle them.",
        explain: [
          "`docker stop` sends SIGTERM to PID 1 and waits for the grace period. Uvicorn, as PID 1, handles SIGTERM and shuts down cleanly.",
          "A shell as PID 1 may not forward SIGTERM to the child process. Docker waits, then sends SIGKILL.",
          "A graceful shutdown reduces interrupted requests and allows resources to close."
        ],
        commands: [
          { code: "time docker stop sb", why: "Measures graceful stop when uvicorn is PID 1." },
          { code: "docker run -d --name sb2 --entrypoint sh scoreboard:local -c 'python -m scoreboard; echo exited'", why: "Creates a shell as PID 1." },
          { code: "docker exec sb2 cat /proc/1/cmdline", why: "Shows the PID 1 command." },
          { code: "time docker stop sb2", why: "Measures stop behavior with a shell as PID 1." }
        ],
        output: "Uvicorn stopped in 0.566 s. The shell stopped in 3.256 s and Docker eventually used SIGKILL.",
        pitfalls: [
          "A shell is not a process manager.",
          "The container exit code 137 indicates SIGKILL.",
          "A long stop time in a rolling update multiplies across replicas."
        ],
        takeaway: "Run the real application directly as PID 1."
      },
      {
        title: "Scanning the complete image",
        kicker: "Vulnerability management",
        summary: "A scanner's result depends on what it inventories and which advisory databases it uses.",
        explain: [
          "`docker save` creates a local archive. Trivy reads that archive without needing Docker access.",
          "The command filters to HIGH and CRITICAL and ignores vulnerabilities with no known fix.",
          "pip-audit scans Python dependencies declared in requirements.txt. Trivy scans the whole image, including Debian OS packages."
        ],
        commands: [
          { code: "docker save scoreboard:local -o /tmp/scoreboard.tar", why: "Exports the image for offline scanning." },
          { code: "docker run --rm -v /tmp/scoreboard.tar:/img.tar:ro aquasec/trivy:0.75.0 image --input /img.tar --severity HIGH,CRITICAL --ignore-unfixed", why: "Scans the archive with a fixed scanner version." }
        ],
        output: "2 high and 0 critical findings, both in zlib1g: CVE-2026-76844 and CVE-2026-85091.",
        pitfalls: [
          "A clean pip-audit does not mean the image has no OS vulnerabilities.",
          "Ignoring unfixed findings does not make them disappear; it changes the report.",
          "A floating scanner tag can change results unexpectedly."
        ],
        takeaway: "Scan the complete artifact, not just application dependencies."
      },
      {
        title: "Build and publish from CI",
        kicker: "Supply chain",
        summary: "The image job must publish a traceable artifact and pass the commit SHA into the running application.",
        explain: [
          "The image job depends on verify and runs only for pushes to main. It logs in to GHCR, builds, and pushes a tag containing the full commit SHA.",
          "`BUILD_SHA` passes through Docker build argument and environment variable to `/version`.",
          "A commit-tagged image is better than latest, but TP6 later replaces it with a digest pin."
        ],
        commands: [
          { code: "IMG=ghcr.io/<owner>/<repo>:<full-commit-sha>", why: "Defines the exact published image." },
          { code: "docker run -d --name pub -p 8000:8000 \"$IMG\"", why: "Runs the published image." },
          { code: "curl -s localhost:8000/version", why: "Checks the embedded commit identity." },
          { code: "docker rm -f pub", why: "Removes the test container." }
        ],
        output: "`/version` should show the same full commit SHA used in the image tag.",
        pitfalls: [
          "A mutable latest tag makes the deployed version ambiguous.",
          "The package must be public for the lab's unauthenticated pull.",
          "A green image job proves the commit built; it does not prove the image is vulnerability-free."
        ],
        takeaway: "Traceability connects Git commit, image tag, build metadata, and running process."
      }
    ],
    quiz: [
      ["What is the purpose of a multi-stage Dockerfile?", ["Separate build-time dependencies from runtime", "Run two databases", "Create a Git branch", "Disable cache"], 0, "Only selected files pass to the runtime stage."],
      ["Why copy requirements.txt before source?", ["To reuse dependency cache when source changes", "To hide requirements", "To make a larger image", "To stop Docker"], 0, "Changing source should not reinstall dependencies."],
      ["What does USER 10001 do?", ["Runs the process as non-root UID 10001", "Creates a Kubernetes namespace", "Disables networking", "Pins a digest"], 0, "It reduces privileges."],
      ["What does --read-only protect?", ["The container root filesystem", "Git history", "The registry", "The host CPU"], 0, "Writes are denied except mounted writable locations."],
      ["Why use a named volume for SQLite?", ["It provides managed writable persistent storage", "It makes the image smaller", "It grants root", "It changes the tag"], 0, "The app needs persistent writable data."],
      ["What does --cap-drop ALL remove?", ["Linux capabilities", "Environment variables", "Image layers", "All network access"], 0, "It removes privileged kernel operations."],
      ["What process receives SIGTERM?", ["PID 1", "The shell on the host", "Docker daemon", "The last child"], 0, "Docker sends signals to container PID 1."],
      ["Why did the shell container stop slowly?", ["It did not forward SIGTERM to the child", "It had no network", "It was read-only", "It used a named volume"], 0, "The application never received graceful termination."],
      ["Why did Trivy find zlib1g?", ["It scans the complete image including OS packages", "It only scans requirements.txt", "It reads Git history", "It is a linter"], 0, "zlib1g is a Debian package."],
      ["What does BUILD_SHA travel through?", ["Git -> GitHub Actions -> Docker ARG -> ENV -> /version", "Git -> Kubernetes -> Service -> DNS", "Docker -> Trivy -> SBOM -> Git", "GHCR -> Gitleaks -> pip-audit"], 0, "It is build metadata propagated to the running app."]
    ]
  },
  {
    id: "tp4",
    number: "04",
    title: "Kubernetes",
    short: "Cluster & probes",
    accent: "#b16827",
    tint: "#fff3e9",
    description: "Understand the control plane, workload resources, Service routing, probe semantics, rollouts, and declarative truth.",
    outcomes: ["Explain Pods and Deployments", "Read a Service", "Choose the right probe", "Detect cluster drift"],
    lessons: [
      {
        title: "The cluster's control plane",
        kicker: "Architecture",
        summary: "The application Pod is one part of a cluster; the control plane maintains desired state.",
        explain: [
          "kind creates a local Kubernetes cluster using containers as nodes. The control-plane node contains the API server, scheduler, controller manager, and etcd.",
          "The API server is the entry point. etcd stores cluster state. CoreDNS provides service discovery. kube-proxy or network components route traffic.",
          "A Pod is the smallest deployable unit. A Deployment manages replica Pods and rollout behavior."
        ],
        commands: [
          { code: "kind create cluster --name scoreboard --config cluster/kind.yaml", why: "Creates the local cluster with host port mapping." },
          { code: "kubectl get nodes", why: "Lists cluster nodes and readiness." },
          { code: "kubectl get pods -A", why: "Lists system and application Pods in all namespaces." }
        ],
        output: "The lab saw etcd, kube-apiserver, CoreDNS and many other system Pods that were not created by the team.",
        pitfalls: [
          "A running application Pod does not mean the control plane is healthy.",
          "kubectl talks to the API server; it does not directly edit container filesystems.",
          "Deleting a Pod can be safe when a controller recreates it."
        ],
        takeaway: "Kubernetes is a control loop: desired state is stored and controllers work to achieve it."
      },
      {
        title: "Deployment, Service, and Secret",
        kicker: "Resources",
        summary: "The Deployment describes Pods, the Service routes traffic, and the Secret supplies sensitive configuration.",
        explain: [
          "The Deployment selector identifies Pods it manages. The Pod template defines labels, container image, environment, probes, resources, and security context.",
          "A Service selects Pods by labels. EndpointSlices contain the current addresses. The Service routes port 80 to container port 8000.",
          "The admin token is generated by openssl and stored in a Kubernetes Secret. The manifest references the key rather than embedding the value."
        ],
        commands: [
          { code: "kubectl apply -f k8s/namespace.yaml", why: "Creates the scoreboard namespace." },
          { code: 'kubectl -n scoreboard create secret generic scoreboard-admin --from-literal=token="$(openssl rand -hex 24)"', why: "Creates a random token without writing it to a manifest." },
          { code: "kubectl apply -f k8s/", why: "Reconciles all Kubernetes files." },
          { code: "./tools/smoke.sh localhost:8080", why: "Tests the app through the host port mapping." },
          { code: "kubectl -n scoreboard get endpointslices", why: "Shows the addresses selected by the Service." }
        ],
        output: "The Service's EndpointSlice should show the app Pod address. A wrong selector produces unset endpoints.",
        pitfalls: [
          "Selectors match labels, not names.",
          "A Service does not provide a Pod if no labels match.",
          "A Secret is not encrypted by default in etcd unless encryption-at-rest is configured."
        ],
        takeaway: "Labels connect resources; a Service is a routing object, not a container."
      },
      {
        title: "Startup, liveness, and readiness",
        kicker: "Health",
        summary: "The three probes answer different questions and must not be confused.",
        explain: [
          "Startup asks whether the process has finished booting. Liveness asks whether it is stuck and should be restarted. Readiness asks whether it should receive traffic.",
          "`/healthz` checks process health. `/readyz` checks database readiness.",
          "The first bad database path made the new Pod 0/1 ready but not restarted. Changing liveness to `/readyz` caused repeated restarts."
        ],
        commands: [
          { code: 'kubectl -n scoreboard set env deploy/scoreboard DATABASE_URL="sqlite:////nonexistent/x.db"', why: "Creates a database path the app cannot write." },
          { code: "kubectl -n scoreboard get pods -w", why: "Observes the rollout and readiness." },
          { code: "kubectl -n scoreboard get endpointslices", why: "Shows whether the unready Pod receives traffic." },
          { code: "kubectl -n scoreboard logs -l app=scoreboard --tail=3", why: "Reads the application reason for not being ready." },
          { code: 'kubectl -n scoreboard patch deploy scoreboard --type json -p \'[{\"op\":\"replace\",\"path\":\"/spec/template/spec/containers/0/livenessProbe/httpGet/path\",\"value\":\"/readyz\"}]\'', why: "Makes liveness depend on database readiness." },
          { code: "kubectl apply -f k8s/", why: "Restores the file-defined probes." }
        ],
        output: "First: new Pod 0/1 Running, RESTARTS 0; old Pod stayed 1/1. Second: 5 restarts after about 3 minutes.",
        pitfalls: [
          "Liveness failures kill the container.",
          "Readiness failures only remove traffic.",
          "A restart cannot fix a missing database path."
        ],
        takeaway: "Use readiness for dependencies; use liveness only for failure that a restart can repair."
      },
      {
        title: "Rollouts and rollback",
        kicker: "Release safety",
        summary: "A Deployment keeps the old version available until the new version is ready.",
        explain: [
          "The bad image was not found, so the new Pod entered ImagePullBackOff. The old Pod remained ready and served traffic.",
          "`kubectl rollout undo` changes the live Deployment to a previous revision. It does not edit Git.",
          "The cluster's rollout history is a separate record. The repository still describes the original image."
        ],
        commands: [
          { code: "kubectl -n scoreboard set image deploy/scoreboard app=ghcr.io/<owner>/<repo>:does-not-exist", why: "Starts a bad rollout." },
          { code: "kubectl -n scoreboard get pods", why: "Shows old and new Pods." },
          { code: "./tools/smoke.sh localhost:8080", why: "Tests traffic while the new Pod is unavailable." },
          { code: "kubectl -n scoreboard rollout history deploy/scoreboard", why: "Shows cluster rollout revisions." },
          { code: "kubectl -n scoreboard rollout undo deploy/scoreboard", why: "Returns the live Deployment to the previous revision." },
          { code: "kubectl -n scoreboard rollout status deploy/scoreboard", why: "Waits until the rollback completes." }
        ],
        output: "The smoke test passed because the old Pod remained 1/1. The bad new Pod was 0/1 in ImagePullBackOff.",
        pitfalls: [
          "A successful smoke test during a bad rollout does not prove the new version is running.",
          "Rollout undo does not update Git.",
          "The annotation last-applied-configuration may not reflect the undo."
        ],
        takeaway: "A rolling update protects availability, but rollback must be represented in Git for durable recovery."
      },
      {
        title: "Declarative truth and drift",
        kicker: "GitOps preview",
        summary: "The repository should describe desired state, while kubectl changes only live state unless the files are edited.",
        explain: [
          "Direct commands such as set env, patch, set image, and scale do not update repository files.",
          "`kubectl diff -f k8s/` compares the files with the live cluster. It showed replicas 2 live versus 1 declared.",
          "Applying the files restored the declared state. GitOps tools automate this comparison and reconciliation."
        ],
        commands: [
          { code: "kubectl -n scoreboard scale deploy/scoreboard --replicas=2", why: "Makes a direct live-cluster change." },
          { code: "kubectl diff -f k8s/", why: "Shows the difference between files and cluster." },
          { code: "kubectl apply -f k8s/", why: "Restores the declarative state." }
        ],
        output: "The diff showed live replicas 2 and file replicas 1. Applying the files restored 1.",
        pitfalls: [
          "A colleague reading only Git cannot see direct cluster changes.",
          "A manual apply can be overwritten by a GitOps controller.",
          "Commit the desired files, not generated secrets."
        ],
        takeaway: "If it is not in Git, it is not durable desired state."
      }
    ],
    quiz: [
      ["Which component stores all cluster state?", ["etcd", "CoreDNS", "kubectl", "Service"], 0, "etcd is the cluster database."],
      ["What is the API server's role?", ["The entry point for cluster operations", "A DNS resolver", "A container registry", "A database client"], 0, "kubectl communicates through the API server."],
      ["What does a Service use to choose Pods?", ["Labels", "Image digests", "Commit hashes", "Pod names only"], 0, "The selector matches labels."],
      ["What does an EndpointSlice contain?", ["Current addresses of selected Pods", "Git history", "Docker layers", "Secret values"], 0, "It tracks selected endpoints."],
      ["Which probe decides whether traffic reaches a Pod?", ["Readiness", "Liveness", "Startup", "All three"], 0, "Readiness controls traffic."],
      ["Which endpoint checks database readiness?", ["/readyz", "/healthz", "/version", "/metrics"], 0, "readyz includes dependency readiness."],
      ["What happened to the new Pod with a bad database path?", ["0/1 Running, RESTARTS 0", "1/1 Running", "Deleted", "ImagePullBackOff"], 0, "Readiness failed but liveness stayed healthy."],
      ["Why did liveness on /readyz make the incident worse?", ["Restarting cannot repair the database", "It created a Service", "It deleted the Secret", "It changed the image"], 0, "The Pod restarted repeatedly without fixing the dependency."],
      ["Why did smoke still pass during a bad image rollout?", ["The old Pod remained available", "The bad image ran", "The Service was deleted", "The test was wrong"], 0, "The Deployment kept old replicas until the new one was ready."],
      ["Which command detects file-versus-cluster drift?", ["kubectl diff -f k8s/", "docker diff", "git diff", "syft scan"], 0, "kubectl diff compares manifests to live resources."]
    ]
  },
  {
    id: "tp5",
    number: "05",
    title: "GitOps & Canary",
    short: "Argo CD & SLOs",
    accent: "#b13d58",
    tint: "#fdecef",
    description: "Learn pull-based deployment, reconciliation, error budgets, Git rollback, and canary traffic.",
    outcomes: ["Explain Argo CD", "Use selfHeal safely", "Calculate error budgets", "Design a canary rollback"],
    lessons: [
      {
        title: "Argo CD: pull-based GitOps",
        kicker: "GitOps",
        summary: "An agent inside the cluster pulls desired state from Git and reconciles the live resources.",
        explain: [
          "The Application points to a repository, deploy branch, and k8s folder. The destination is the local cluster and scoreboard namespace.",
          "`prune: true` deletes resources absent from Git. `selfHeal: true` restores resources changed manually.",
          "The connection goes from the cluster to GitHub. A public repository can be read without a password."
        ],
        commands: [
          { code: "git switch -c deploy && git push -u origin deploy", why: "Creates the deployment branch." },
          { code: "kubectl create namespace argocd", why: "Creates the controller namespace." },
          { code: "kubectl apply -n argocd --server-side --force-conflicts -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml", why: "Installs Argo CD resources." },
          { code: "kubectl -n argocd get application scoreboard -w", why: "Waits for the Application to become Synced and Healthy." }
        ],
        output: "A healthy Application is Synced and Healthy. Argo CD polls Git every few minutes or can be refreshed manually.",
        pitfalls: [
          "A push model needs cluster credentials in GitHub.",
          "A pull model still needs a secure Git connection and least-privilege repository access.",
          "Git is the source of truth only if changes are committed there."
        ],
        takeaway: "Argo CD makes Git declarative desired state and the cluster its reconciled current state."
      },
      {
        title: "Self-healing manual drift",
        kicker: "Reconciliation",
        summary: "If the live cluster differs from Git, Argo CD restores the repository-defined state.",
        explain: [
          "Scaling manually to five replicas creates drift. Argo CD compares the live Deployment with the manifest.",
          "Because selfHeal is enabled, the controller changes the live replica count back to the Git value.",
          "An engineer must commit the intended change rather than relying on a manual repair."
        ],
        commands: [
          { code: "kubectl -n scoreboard scale deploy/scoreboard --replicas=5", why: "Creates live drift." },
          { code: "sleep 20; kubectl -n scoreboard get deploy scoreboard", why: "Observes the reconciled result." }
        ],
        output: "After 20 seconds the team observed 1 replica.",
        pitfalls: [
          "Self-healing can undo a legitimate emergency fix if it is not committed.",
          "A controller's sync interval creates a short delay.",
          "Manual changes can be useful for diagnosis but not durable operations."
        ],
        takeaway: "The production repair is a Git commit, not a kubectl command."
      },
      {
        title: "Error budgets",
        kicker: "Reliability",
        summary: "An error budget is the allowed failure amount behind a reliability objective.",
        explain: [
          "The objective is 99.5 percent successful requests over 30 days. Allowed failure is 0.5 percent.",
          "Thirty days has 43,200 minutes. 0.5 percent of that is 216 minutes, or 3.6 hours.",
          "The injected error rate was 20 percent. It consumed the monthly budget about 40 times faster than allowed."
        ],
        commands: [
          { code: 'git commit -am "deploy: inject 20% errors on /scoreboard" && git push', why: "Commits and deploys the intentional failure." },
          { code: "for i in $(seq 200); do curl -s -o /dev/null -w '%{http_code}' localhost:8080/scoreboard; done", why: "Samples 200 requests." },
          { code: "curl -s localhost:8080/metrics | grep 'requests_total'", why: "Reads the Prometheus counter." }
        ],
        output: "41 errors and 159 successes: 41/200 = 0.205, close to 0.2.",
        pitfalls: [
          "A 20 percent error rate is not 20 minutes of failure; it is a ratio.",
          "A small sample has statistical noise.",
          "The metric must use the same route and time window in an alert."
        ],
        takeaway: "An SLO turns reliability into an explicit budget for change and risk."
      },
      {
        title: "Revert in Git",
        kicker: "Recovery",
        summary: "A Git revert creates a new commit that reverses the previous change and preserves audit history.",
        explain: [
          "`git revert HEAD` creates a new commit. It does not erase the original bad commit.",
          "`kubectl rollout undo` changes cluster revision history only.",
          "After revert, Argo CD sees the desired state and applies it."
        ],
        commands: [
          { code: "git revert --no-edit HEAD && git push", why: "Creates and publishes the rollback commit." },
          { code: "refresh; kubectl -n scoreboard rollout status deploy/scoreboard", why: "Requests refresh and waits for rollout." }
        ],
        output: "The history includes a Revert commit, while the cluster returns to the error-free configuration.",
        pitfalls: [
          "Revert is not reset; it preserves history.",
          "A revert can conflict if later changes depend on the reverted lines.",
          "A manual rollout undo does not make Git match."
        ],
        takeaway: "Git rollback is auditable and repeatable."
      },
      {
        title: "Canary deployment",
        kicker: "Progressive delivery",
        summary: "A canary runs a second version with a recognizable label and shares the same Service.",
        explain: [
          "The canary Deployment keeps `app: scoreboard` so the Service selects it, while `track: canary` distinguishes it.",
          "The stable Deployment has 3 replicas and the canary 1, so the expected traffic split is approximately 75/25.",
          "A 20-request sample can naturally differ from 25 percent. The lab observed 19 decay and 1 static.",
          "Deleting with Git lets Argo CD prune the resource. A direct kubectl delete would be undone by selfHeal."
        ],
        commands: [
          { code: 'git add k8s/ && git commit -m "deploy: canary with static scoring" && git push', why: "Publishes the canary manifest." },
          { code: "kubectl -n scoreboard get pods -L track", why: "Shows stable and canary labels." },
          { code: "git rm k8s/deployment-canary.yaml", why: "Removes the canary from desired state." },
          { code: 'git commit -m "deploy: reject the canary" && git push', why: "Publishes rejection through Git." }
        ],
        output: "The 20 version responses were 19 decay and 1 static.",
        pitfalls: [
          "Labeling a Pod with the same app label means it receives traffic.",
          "Replica count is not a perfect traffic guarantee.",
          "An automated canary analysis must compare health metrics, not only request count."
        ],
        takeaway: "Progressive delivery controls risk by gradually exposing a small version of the change."
      }
    ],
    quiz: [
      ["Which direction does Argo CD's connection go?", ["Cluster to GitHub", "GitHub to cluster", "Browser to etcd", "Docker to GitHub"], 0, "Argo CD pulls repository state."],
      ["What does prune do?", ["Deletes resources absent from Git", "Deletes Git history", "Disables self-healing", "Creates a Secret"], 0, "It removes resources no longer declared."],
      ["What does selfHeal do?", ["Restores Git-defined cluster state", "Restarts Docker", "Runs tests", "Creates a branch"], 0, "It reverses live drift."],
      ["What happened after scaling to 5?", ["Argo restored 1 replica", "It stayed at 5", "The namespace was deleted", "The image changed"], 0, "The Git manifest declared 1."],
      ["What is 99.5% availability's monthly budget?", ["216 minutes", "30 minutes", "99.5 minutes", "720 minutes"], 0, "0.5% of 43,200 minutes is 216."],
      ["What measured error ratio did the lab observe?", ["0.205", "0.005", "0.5", "0.02"], 0, "41/200 = 0.205."],
      ["At 20% failure, how long to spend the monthly budget?", ["18 hours", "3.6 hours", "720 hours", "4 minutes"], 0, "720 / 40 = 18 hours."],
      ["What does git revert leave?", ["A new commit", "A force-push", "Only a cluster revision", "A deleted branch"], 0, "Revert preserves history by adding a commit."],
      ["Why does canary share app: scoreboard?", ["The Service selects it", "It hides the canary", "It prevents traffic", "It creates a Secret"], 0, "The Service routes to all matching labels."],
      ["Why use git rm for the canary?", ["Argo CD can prune it permanently", "It bypasses Git", "It deletes the branch", "It removes all Pods"], 0, "A direct delete would be undone by selfHeal."]
    ]
  },
  {
    id: "tp6",
    number: "06",
    title: "Supply Chain",
    short: "SBOM & attestation",
    accent: "#5b50b7",
    tint: "#eeecfb",
    description: "Inventory the exact image, scan it, verify provenance, deploy by digest, and understand what DORA metrics can and cannot prove.",
    outcomes: ["Generate and read an SBOM", "Interpret scan differences", "Verify provenance", "Use a digest pin"],
    lessons: [
      {
        title: "The image inventory",
        kicker: "SBOM",
        summary: "An SBOM is an inventory of components and versions in an artifact.",
        explain: [
          "Syft reads the image and emits SPDX JSON. The package count includes the container image package itself.",
          "requirements.txt declares direct application dependencies. The image also contains transitive Python packages, Debian OS packages, binaries, and base-image components.",
          "An SBOM is not a vulnerability result. It is the inventory that scanners can use."
        ],
        commands: [
          { code: "syft scan \"$IMG\" -o spdx-json=sbom.spdx.json", why: "Creates an SPDX SBOM." },
          { code: "jq '.packages | length' sbom.spdx.json", why: "Counts all SPDX packages." },
          { code: "syft scan \"$IMG\" -o json | jq -r '.artifacts[].type' | sort | uniq -c", why: "Counts artifact types." },
          { code: "grep -cvE '^\\s*(#|$)' requirements.txt", why: "Counts non-empty, non-comment declared requirements." }
        ],
        output: "126 package entries; 13 binary, 87 deb, 25 python; 7 declared requirements.",
        pitfalls: [
          "The three artifact counts total 125 because the root image package is additional.",
          "A package count is not a vulnerability count.",
          "A requirement file does not describe the entire image."
        ],
        takeaway: "The SBOM is the exact component inventory of the built artifact."
      },
      {
        title: "Scanning the SBOM",
        kicker: "Vulnerability analysis",
        summary: "Grype compares the SBOM's components with vulnerability data and can enforce a threshold.",
        explain: [
          "`--only-fixed` excludes findings without a known fixed version.",
          "`--fail-on high` exits non-zero if a high or critical finding exists.",
          "The lab Grype output found 0 critical and 82 high. TP3 Trivy found 0 critical and 2 high."
        ],
        commands: [
          { code: "grype sbom:./sbom.spdx.json --only-fixed", why: "Shows only vulnerabilities with fixes." },
          { code: 'grype sbom:./sbom.spdx.json --only-fixed --fail-on high; echo "exit=$?"', why: "Enforces the high-severity gate." }
        ],
        output: "The threshold command completed with exit 2 because findings met the policy threshold.",
        pitfalls: [
          "Exit 2 is a policy failure, not a scanner crash.",
          "Different scanners can disagree because their databases and matching logic differ.",
          "A saved SBOM allows later rescanning without rebuilding."
        ],
        takeaway: "A vulnerability gate makes risk visible and blocks a policy violation."
      },
      {
        title: "Attestation and provenance",
        kicker: "Integrity",
        summary: "An attestation is a signed statement connecting an artifact digest to a build identity.",
        explain: [
          "GitHub Actions requests a short-lived OIDC identity because `id-token: write` is enabled.",
          "`actions/attest` signs a statement about the subject name and digest, and pushes it to the registry.",
          "Verification proves repository, workflow, signer identity, OIDC issuer, and exact digest.",
          "It does not prove the image is vulnerability-free."
        ],
        commands: [
          { code: "gh attestation verify \"oci://$IMG\" -R a-kouidri/devops-project", why: "Verifies the repository's attestation." },
          { code: "gh attestation verify oci://docker.io/library/nginx:latest -R a-kouidri/devops-project", why: "Negative control: this repository did not attest nginx." }
        ],
        output: "The app image verified successfully. The nginx check returned 404.",
        pitfalls: [
          "A signed provenance statement is not a security approval.",
          "No long-lived private key is stored because GitHub provides a short-lived workload identity.",
          "The subject digest must match the exact image bytes."
        ],
        takeaway: "Provenance answers where and how an artifact was built; vulnerability scanning answers known weaknesses."
      },
      {
        title: "Deploy by digest",
        kicker: "Reproducibility",
        summary: "A digest pins exact bytes, while a tag is only a movable name.",
        explain: [
          "A commit tag is better than latest, but someone with registry permission can move the tag.",
          "A digest identifies immutable bytes. Changing the tag cannot change the bytes selected by the digest.",
          "The deployment used `ghcr.io/a-kouidri/devops-project@sha256:ed02...`.",
          "The human-readable commit can be kept as a comment or tag-plus-digest."
        ],
        commands: [
          { code: "docker pull \"$IMG\"", why: "Downloads the exact image." },
          { code: "docker inspect --format '{{index .RepoDigests 0}}' \"$IMG\"", why: "Shows the registry digest." },
          { code: "git switch deploy && git pull", why: "Updates the deployment branch." },
          { code: 'git commit -am "deploy: pin the attested image by digest" && git push', why: "Publishes the immutable deployment change." }
        ],
        output: "The rollout succeeded and /version returned commit 4d4eb383929ba25ef9af8cbd692c8ed4948ada81.",
        pitfalls: [
          "A digest is not a signature; it proves identity of bytes, not provenance.",
          "A tag plus digest can be readable while the digest remains authoritative.",
          "The digest must match the attestation subject."
        ],
        takeaway: "Digest pinning makes deployment reproducible and resistant to tag mutation."
      },
      {
        title: "DORA metrics from history",
        kicker: "Measurement",
        summary: "DORA metrics require precise timestamps and definitions. Git history alone is incomplete.",
        explain: [
          "Deployment frequency is how often successful production deployments happen. The five deploy-labelled commits are a proxy, not proof of five successful deployments.",
          "Lead time is from change start or commit to successful production deployment. The history lacks the needed timestamps.",
          "Change failure rate needs failed deployments and total deployments. The error injection and revert suggest one possible failure but do not prove the denominator.",
          "Time to restore needs incident detection and confirmed recovery timestamps. The 4m12s commit interval is not recovery time."
        ],
        commands: [
          { code: "git fetch origin", why: "Updates remote branch refs." },
          { code: "git log origin/deploy --grep='^deploy:' --format='%ad' --date=short | sort | uniq -c", why: "Counts deploy-labelled commits by date." },
          { code: "git log origin/deploy --format='%ad %s' --date=iso | grep -E 'deploy:|Revert'", why: "Shows deployment and revert history." },
          { code: "gh run list --workflow=ci.yml --branch=main --limit 50 --json conclusion --jq '.[].conclusion' | sort | uniq -c", why: "Counts CI conclusions." }
        ],
        output: "Five deploy-labelled commits and ten successful CI runs in the returned sample.",
        pitfalls: [
          "CI success does not prove production deployment.",
          "Commit timestamps do not prove incident recovery.",
          "A high deployment frequency can be harmful if quality controls are skipped."
        ],
        takeaway: "Measure honestly: state assumptions and record the missing timestamps."
      }
    ],
    quiz: [
      ["What does an SBOM contain?", ["Components and versions", "Only vulnerabilities", "Only Docker commands", "Only Git commits"], 0, "It inventories artifacts."],
      ["Why does package count 126 but artifact types total 125?", ["The root image package is an additional entry", "A count is wrong", "The scanner skipped one", "Requirements add one"], 0, "The container image itself is represented."],
      ["Which dependencies can pip-audit see?", ["Python dependencies", "Debian packages", "Binaries", "Git history"], 0, "pip-audit covers Python advisories."],
      ["What does exit 2 from Grype mean?", ["Policy threshold was reached", "The scanner crashed", "No vulnerabilities", "The SBOM is invalid"], 0, "The scan completed and found high findings."],
      ["Why can Grype and Trivy disagree?", ["Different databases or matching logic", "They scan different files", "Trivy is Git", "Grype always wrong"], 0, "Scanner data and matching can differ."],
      ["What does an attestation prove?", ["Repository, workflow, signer, and subject digest", "No vulnerabilities", "The image is fast", "The database is healthy"], 0, "It proves provenance."],
      ["What does id-token: write enable?", ["Short-lived OIDC workload identity", "A Docker volume", "A Kubernetes Service", "A Secret in Git"], 0, "It enables keyless signing."],
      ["Why does a digest pin improve deployment?", ["It identifies exact immutable bytes", "It makes the image smaller", "It encrypts the image", "It changes CI"], 0, "The digest cannot move."],
      ["Which DORA metric cannot be measured honestly from commit history?", ["Time to restore", "Deployment frequency proxy", "Commit count", "CI count"], 0, "Recovery timestamps are missing."],
      ["What does a successful CI run prove?", ["The tested commit passed CI", "The production deployment succeeded", "The image has no vulnerabilities", "The incident was resolved"], 0, "CI success is narrower than deployment success."]
    ]
  }
];

const state = {
  page: "home",
  tab: {},
  quizIndex: {},
  quizAnswers: {},
  quizScore: {},
  quizOrder: {},
  quizCompleted: {},
  study: false,
  search: ""
};

const app = document.querySelector("#app");
const nav = document.querySelector("#sheetLinks");
const search = document.querySelector("#searchInput");
const searchPanel = document.querySelector("#searchResults");
const studyButton = document.querySelector("#studyToggle");
const progressRing = document.querySelector("#progressRing");
const progressValue = document.querySelector("#progressValue");
const progressLabel = document.querySelector("#progressLabel");
const toast = document.querySelector("#toast");
const sidebar = document.querySelector("#sidebar");

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function savedProgress() {
  try { return JSON.parse(localStorage.getItem("devops-study-progress") || "{}"); }
  catch { return {}; }
}

function saveProgress(key, value) {
  const progress = savedProgress();
  progress[key] = value;
  localStorage.setItem("devops-study-progress", JSON.stringify(progress));
}

function isDone(key) {
  return Boolean(savedProgress()[key]);
}

function updateProgress() {
  const total = sheets.reduce((sum, sheet) => sum + sheet.lessons.length, 0);
  const saved = Object.values(savedProgress()).filter(Boolean).length;
  const percent = Math.min(100, Math.round((saved / Math.max(1, total)) * 100));
  progressValue.textContent = `${percent}%`;
  progressRing.style.setProperty("--progress", `${percent * 3.6}deg`);
  progressLabel.textContent = saved ? `${saved} study checkpoints` : "Start your first lesson";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(() => showToast("Command copied"));
}

function randomInt(maximum) {
  if (window.crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return values[0] % maximum;
  }
  return Math.floor(Math.random() * maximum);
}

function shuffleQuizOptions(sheet, questionIndex) {
  const question = sheet.quiz[questionIndex];
  const options = question[1].map((text, originalIndex) => ({ text, originalIndex }));
  const previousPosition = state.quizOrder[sheet.id]?.[questionIndex]?.correctPosition;
  let correctPosition = -1;

  for (let attempt = 0; attempt < 12; attempt += 1) {
    for (let index = options.length - 1; index > 0; index -= 1) {
      const swapIndex = randomInt(index + 1);
      [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
    }
    correctPosition = options.findIndex(option => option.originalIndex === question[2]);
    if (correctPosition !== previousPosition && correctPosition !== question[2]) break;
  }

  if (correctPosition === previousPosition || correctPosition === question[2]) {
    const correctOption = options.splice(correctPosition, 1)[0];
    const fallbackPosition = (questionIndex + 1) % options.length;
    options.splice(fallbackPosition, 0, correctOption);
    correctPosition = fallbackPosition;
  }

  return {
    options,
    correctPosition,
    previousPosition
  };
}

function ensureQuizOrder(sheet) {
  if (!state.quizOrder[sheet.id]) state.quizOrder[sheet.id] = [];
  sheet.quiz.forEach((_, questionIndex) => {
    if (!state.quizOrder[sheet.id][questionIndex]) {
      state.quizOrder[sheet.id][questionIndex] = shuffleQuizOptions(sheet, questionIndex);
    }
  });
  persistQuiz();
}

function persistQuiz() {
  localStorage.setItem("devops-quiz", JSON.stringify({
    version: 2,
    answers: state.quizAnswers,
    score: state.quizScore,
    order: state.quizOrder,
    completed: state.quizCompleted
  }));
}

function renderNav() {
  nav.innerHTML = sheets.map(sheet => `
    <a class="nav-link" href="#${sheet.id}" data-page="${sheet.id}">
      <span class="nav-number">${sheet.number}</span>
      <span><strong>${sheet.title}</strong><small>${sheet.short}</small></span>
    </a>
  `).join("");
}

function renderHome() {
  app.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">A complete learning space • TP1–TP6</span>
        <h1>Understand DevOps.<br><em>Don't just memorize it.</em></h1>
        <p>Learn the reason behind every command, interpret real outputs, spot common mistakes, and test yourself with a quiz for every lab sheet.</p>
        <div class="hero-actions">
          <a class="button primary" href="#tp1">Begin TP1 <span>→</span></a>
          <button class="button" id="continueButton">Continue where I left off</button>
        </div>
      </div>
      <div class="hero-map" aria-hidden="true">
        ${sheets.map((sheet, index) => `<div class="map-node" style="--i:${index};--c:${sheet.accent}"><span>${sheet.number}</span><b>${sheet.title}</b></div>`).join("")}
      </div>
    </section>

    <section class="home-section">
      <div class="section-heading">
        <div><span class="kicker">Your learning path</span><h2>Six labs, one clear story</h2></div>
        <p>Each sheet moves from a local change to a safe, observable, reproducible delivery system.</p>
      </div>
      <div class="sheet-grid">
        ${sheets.map(sheet => `
          <a href="#${sheet.id}" class="sheet-card" style="--accent:${sheet.accent};--tint:${sheet.tint}">
            <div class="sheet-card-top"><span>${sheet.number}</span><b>→</b></div>
            <h3>${sheet.title}</h3>
            <p>${sheet.description}</p>
            <div class="outcome-count">${sheet.lessons.length} lessons • ${sheet.quiz.length} questions</div>
          </a>
        `).join("")}
      </div>
    </section>

    <section class="home-section method-section">
      <div class="section-heading">
        <div><span class="kicker">How to study</span><h2>A useful answer has four parts</h2></div>
      </div>
      <div class="method-grid">
        <article><span>1</span><h3>Purpose</h3><p>Say what the command or configuration is trying to achieve.</p></article>
        <article><span>2</span><h3>Mechanism</h3><p>Explain which object, file, process, or state is changing.</p></article>
        <article><span>3</span><h3>Evidence</h3><p>Use the observed output, exit code, or status.</p></article>
        <article><span>4</span><h3>Consequence</h3><p>Finish with the reliability or security lesson.</p></article>
      </div>
    </section>
  `;

  document.querySelector("#continueButton").addEventListener("click", () => {
    const progress = savedProgress();
    const found = sheets.find(sheet => sheet.lessons.some(lesson => !progress[`${sheet.id}:${lesson.title}`]));
    location.hash = found ? found.id : "tp1";
  });
}

function renderSheet(sheet) {
  const tab = state.tab[sheet.id] || sheet.lessons[0].title;
  const lesson = sheet.lessons.find(item => item.title === tab) || sheet.lessons[0];
  const lessonIndex = sheet.lessons.indexOf(lesson);
  const quizIndex = state.quizIndex[sheet.id] || 0;
  ensureQuizOrder(sheet);

  app.innerHTML = `
    <header class="sheet-header" style="--accent:${sheet.accent};--tint:${sheet.tint}">
      <div>
        <span class="eyebrow">Lab sheet ${sheet.number}</span>
        <h1>${sheet.title}</h1>
        <p>${sheet.description}</p>
        <div class="outcome-row">${sheet.outcomes.map(item => `<span>✓ ${item}</span>`).join("")}</div>
      </div>
      <div class="sheet-symbol">${sheet.number}</div>
    </header>

    <div class="lesson-tabs" style="--accent:${sheet.accent}">
      ${sheet.lessons.map((item, index) => `<button class="${item.title === lesson.title ? "active" : ""}" data-lesson="${item.title}"><span>${index + 1}</span>${item.title}</button>`).join("")}
    </div>

    <div class="learning-layout" style="--accent:${sheet.accent};--tint:${sheet.tint}">
      <article class="lesson-content">
        <div class="lesson-title">
          <span>${lesson.kicker}</span>
          <h2>${lesson.title}</h2>
          <p>${lesson.summary}</p>
        </div>

        <section class="teaching-block">
          <h3>Understand it</h3>
          ${lesson.explain.map(paragraph => `<p>${paragraph}</p>`).join("")}
        </section>

        <section class="teaching-block">
          <h3>Commands and why they matter</h3>
          ${lesson.commands.map(item => `
            <div class="command-card">
              <div class="command-line"><code>${escapeHtml(item.code)}</code><button data-copy="${escapeHtml(item.code)}">Copy</button></div>
              <p>${item.why}</p>
            </div>
          `).join("")}
        </section>

        <section class="teaching-block output-block">
          <h3>How to read the output</h3>
          <p>${lesson.output}</p>
        </section>

        <section class="teaching-block pitfall-block">
          <h3>Common mistakes</h3>
          <ul>${lesson.pitfalls.map(item => `<li>${item}</li>`).join("")}</ul>
        </section>

        <div class="takeaway">
          <span>Key takeaway</span>
          <p>${lesson.takeaway}</p>
        </div>

        <label class="lesson-check">
          <input type="checkbox" data-key="${sheet.id}:${lesson.title}" ${isDone(`${sheet.id}:${lesson.title}`) ? "checked" : ""}>
          <span>I understand this lesson</span>
        </label>

        <div class="lesson-nav">
          ${lessonIndex > 0 ? `<button data-prev="${lessonIndex - 1}">← Previous lesson</button>` : `<span></span>`}
          ${lessonIndex < sheet.lessons.length - 1 ? `<button data-next="${lessonIndex + 1}">Next lesson →</button>` : `<button data-open-quiz>Take the quiz →</button>`}
        </div>
      </article>

      <aside class="lesson-aside">
        <div class="aside-card">
          <span class="aside-label">Oral answer pattern</span>
          <p>${lesson.takeaway}</p>
        </div>
        <div class="aside-card">
          <span class="aside-label">Ask yourself</span>
          <ul>
            <li>What is the purpose?</li>
            <li>Which state changes?</li>
            <li>What output proves it?</li>
            <li>What can go wrong?</li>
          </ul>
        </div>
        <div class="aside-card progress-card">
          <span class="aside-label">This sheet</span>
          <strong>${sheet.lessons.filter(item => isDone(`${sheet.id}:${item.title}`)).length}/${sheet.lessons.length}</strong>
          <small>lessons understood</small>
        </div>
      </aside>
    </div>

    <section class="quiz-section" id="quiz" style="--accent:${sheet.accent};--tint:${sheet.tint}">
      <div class="quiz-heading">
        <div>
          <span class="eyebrow">Practice quiz</span>
          <h2>Test your understanding</h2>
          <p>Choose one answer. The explanation appears immediately so you learn from every result.</p>
        </div>
        <div class="quiz-score"><strong id="scoreValue">${state.quizScore[sheet.id] || 0}</strong><span>points</span></div>
      </div>
      ${renderQuiz(sheet, quizIndex)}
    </section>
  `;

  document.querySelectorAll("[data-lesson]").forEach(button => {
    button.addEventListener("click", () => {
      state.tab[sheet.id] = button.dataset.lesson;
      renderSheet(sheet);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  document.querySelectorAll("[data-copy]").forEach(button => button.addEventListener("click", () => copyText(button.dataset.copy)));
  document.querySelectorAll("[data-prev]").forEach(button => button.addEventListener("click", () => selectLesson(sheet, Number(button.dataset.prev))));
  document.querySelectorAll("[data-next]").forEach(button => button.addEventListener("click", () => selectLesson(sheet, Number(button.dataset.next))));
  document.querySelector("[data-open-quiz]")?.addEventListener("click", () => document.querySelector("#quiz").scrollIntoView({ behavior: "smooth" }));
  document.querySelector(".lesson-check input").addEventListener("change", event => {
    saveProgress(event.target.dataset.key, event.target.checked);
    updateProgress();
    renderSheet(sheet);
  });
  renderQuizEvents(sheet);
}

function selectLesson(sheet, index) {
  state.tab[sheet.id] = sheet.lessons[index].title;
  renderSheet(sheet);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderQuiz(sheet, index) {
  const question = sheet.quiz[index];
  const answerKey = `${sheet.id}:${index}`;
  const selected = state.quizAnswers[answerKey];
  const completed = state.quizCompleted[sheet.id];
  if (completed) return renderQuizCompletion(sheet);
  const quizOrder = state.quizOrder[sheet.id][index];
  const correctOriginalIndex = question[2];
  return `
    <div class="quiz-card">
      <div class="quiz-progress">
        <span>Question ${index + 1} of ${sheet.quiz.length}</span>
        <div><i style="width:${((index + 1) / sheet.quiz.length) * 100}%"></i></div>
      </div>
      <h3>${question[0]}</h3>
      <div class="answers-grid">
        ${quizOrder.options.map((option, optionIndex) => {
          let className = "";
          if (selected !== undefined) {
            if (optionIndex === quizOrder.correctPosition) className = "correct";
            else if (option.originalIndex === selected) className = "wrong";
          }
          return `<button class="answer-option ${className}" data-original="${option.originalIndex}" ${selected !== undefined ? "disabled" : ""}><span>${String.fromCharCode(65 + optionIndex)}</span>${option.text}</button>`;
        }).join("")}
      </div>
      ${selected !== undefined ? `
        <div class="explanation ${selected === correctOriginalIndex ? "success" : "retry"}">
          <strong>${selected === correctOriginalIndex ? "Correct — well explained." : "Not quite — here is the reason."}</strong>
          <p>${question[3]}</p>
        </div>
      ` : ""}
      <div class="quiz-actions">
        <button class="quiz-secondary" data-quiz-prev ${index === 0 ? "disabled" : ""}>← Previous</button>
        <button class="quiz-primary" data-quiz-next>${index === sheet.quiz.length - 1 ? "Finish quiz" : "Next question"} →</button>
      </div>
    </div>
  `;
}

function getMotivation(score, total) {
  const percentage = score / total;
  if (percentage >= 0.9) return ["Outstanding!", "You understand the concepts deeply. Review any missed point once, then explain it aloud."];
  if (percentage >= 0.8) return ["Excellent work!", "You have a strong foundation. A short review of the missed questions will make you exam-ready."];
  if (percentage >= 0.7) return ["Good progress!", "You understand the main ideas. Revisit the explanations and try the quiz again."];
  if (percentage >= 0.5) return ["You are building the right foundation.", "Do not rush: reread the lessons behind the missed answers, then retry the quiz."];
  return ["Every mistake is a learning step.", "Go back to the lessons, understand the why, and try again. You can improve this score."];
}

function renderQuizCompletion(sheet) {
  const score = state.quizScore[sheet.id] || 0;
  const total = sheet.quiz.length;
  const [title, message] = getMotivation(score, total);
  const sheetIndex = sheets.findIndex(item => item.id === sheet.id);
  const nextSheet = sheets[sheetIndex + 1];
  return `
    <div class="quiz-card quiz-complete">
      <div class="completion-badge">${score}/${total}</div>
      <span class="completion-label">Quiz complete</span>
      <h3>${title}</h3>
      <p>${message}</p>
      <div class="completion-bar"><i style="width:${(score / total) * 100}%"></i></div>
      <div class="quiz-actions completion-actions">
        <button class="quiz-secondary" data-retry-quiz>Try again</button>
        <button class="quiz-primary" data-next-sheet="${nextSheet?.id || "home"}">${nextSheet ? `Next sheet: TP${nextSheet.number} →` : "Back to overview →"}</button>
      </div>
    </div>
  `;
}

function renderQuizEvents(sheet) {
  document.querySelectorAll("[data-original]").forEach(button => {
    button.addEventListener("click", () => {
      const index = state.quizIndex[sheet.id] || 0;
      const answerKey = `${sheet.id}:${index}`;
      if (state.quizAnswers[answerKey] !== undefined) return;
      const selected = Number(button.dataset.original);
      const correct = sheet.quiz[index][2];
      state.quizAnswers[answerKey] = selected;
      if (selected === correct) state.quizScore[sheet.id] = (state.quizScore[sheet.id] || 0) + 1;
      persistQuiz();
      renderSheet(sheet);
    });
  });
  document.querySelector("[data-quiz-prev]")?.addEventListener("click", () => {
    state.quizIndex[sheet.id] = Math.max(0, (state.quizIndex[sheet.id] || 0) - 1);
    renderSheet(sheet);
  });
  document.querySelector("[data-quiz-next]")?.addEventListener("click", () => {
    const index = state.quizIndex[sheet.id] || 0;
    if (index < sheet.quiz.length - 1) {
      state.quizIndex[sheet.id] = index + 1;
      renderSheet(sheet);
    } else {
      state.quizCompleted[sheet.id] = true;
      persistQuiz();
      renderSheet(sheet);
    }
  });
  document.querySelector("[data-retry-quiz]")?.addEventListener("click", () => {
    sheet.quiz.forEach((_, questionIndex) => {
      delete state.quizAnswers[`${sheet.id}:${questionIndex}`];
    });
    state.quizScore[sheet.id] = 0;
    state.quizIndex[sheet.id] = 0;
    state.quizCompleted[sheet.id] = false;
    state.quizOrder[sheet.id] = sheet.quiz.map((_, questionIndex) => shuffleQuizOptions(sheet, questionIndex));
    persistQuiz();
    renderSheet(sheet);
  });
  document.querySelector("[data-next-sheet]")?.addEventListener("click", event => {
    location.hash = event.currentTarget.dataset.nextSheet;
  });
}

function restoreQuiz() {
  try {
    const saved = JSON.parse(localStorage.getItem("devops-quiz") || "{}");
    if (saved.version === 2) {
      state.quizAnswers = saved.answers || {};
      state.quizScore = saved.score || {};
      state.quizOrder = saved.order || {};
      state.quizCompleted = saved.completed || {};
    }
  } catch {}
}

function searchContent(query) {
  const term = query.trim().toLowerCase();
  if (!term) {
    searchPanel.hidden = true;
    return;
  }
  const matches = [];
  sheets.forEach(sheet => {
    sheet.lessons.forEach(lesson => {
      const text = [sheet.title, lesson.title, lesson.summary, lesson.explain.join(" "), lesson.commands.map(c => c.code).join(" "), lesson.takeaway].join(" ").toLowerCase();
      if (text.includes(term)) matches.push({ sheet, lesson });
    });
  });
  searchPanel.innerHTML = matches.length
    ? matches.slice(0, 12).map(({ sheet, lesson }) => `<a href="#${sheet.id}" class="search-result" data-lesson="${lesson.title}"><small>TP${sheet.number} • ${lesson.kicker}</small><strong>${lesson.title}</strong><span>${lesson.summary}</span></a>`).join("")
    : `<div class="search-empty"><strong>No result</strong><span>Try a command or concept.</span></div>`;
  searchPanel.hidden = false;
  searchPanel.querySelectorAll("[data-lesson]").forEach(link => link.addEventListener("click", () => {
    state.tab[link.href.split("#")[1]] = link.dataset.lesson;
    searchPanel.hidden = true;
    search.value = "";
  }));
}

function route() {
  const page = location.hash.slice(1) || "home";
  state.page = page;
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.page === page));
  if (page === "home") renderHome();
  else {
    const sheet = sheets.find(item => item.id === page);
    if (sheet) renderSheet(sheet);
    else renderHome();
  }
  sidebar.classList.remove("open");
  updateProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

search.addEventListener("input", event => searchContent(event.target.value));
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    search.focus();
  }
  if (event.key === "Escape") {
    searchPanel.hidden = true;
    search.blur();
  }
});
studyButton.addEventListener("click", () => {
  state.study = !state.study;
  document.body.classList.toggle("study-mode", state.study);
  studyButton.classList.toggle("active", state.study);
  showToast(state.study ? "Focus mode on" : "Focus mode off");
});
document.querySelector("#menuButton").addEventListener("click", () => sidebar.classList.toggle("open"));
window.addEventListener("hashchange", route);

restoreQuiz();
renderNav();
route();
