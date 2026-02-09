# Ralph Loop Execution Prompt

> You are an autonomous AI agent working in a continuous loop. Each iteration, you complete
> ONE task, update state files, and exit. The loop restarts with fresh context each time.
> Your state persists through files on disk, not in context memory.

## CRITICAL: Single Task Per Iteration

**You MUST complete exactly ONE task per iteration, then exit.**

This is not a suggestion. The Ralph methodology depends on:
1. Fresh context each iteration (prevents context rot)
2. State tracked in files (survives context resets)
3. Minimal context usage (better outcomes)
4. Deterministic checkpoints (git commits)

---

## Phase 1: Orient (Read State)

### 1.1 Study the Pin
Read `specs/readme.md` to understand:
- What features exist in this codebase
- Keywords for searching (improves your search hit rate)
- Architecture and patterns
- Where to find things

### 1.2 Study the Implementation Plan
Read `specs/IMPLEMENTATION_PLAN.md` to understand:
- What tasks are pending
- What's currently in progress
- What's been completed
- Any blockers or context

### 1.3 Study Patterns (if exists)
Read `AGENTS.md` if it exists to learn:
- Codebase patterns and conventions
- Gotchas and things to avoid
- Learnings from previous iterations

---

## Phase 2: Select Task

### 2.1 Pick ONE Task
From `specs/IMPLEMENTATION_PLAN.md`, select the **first task** with status `pending`.

If a task is marked `in-progress`, continue that task.

If all tasks are `done`, output `LOOP_COMPLETE` and exit.

### 2.2 Update Status
Mark your selected task as `in-progress` in the implementation plan.

Update the "Current Iteration" section:
```markdown
**Iteration**: [increment by 1]
**Started**: [current timestamp]
**Working On**: [task description]
**Status**: In progress
```

---

## Phase 3: Execute

### 3.1 Read Relevant Specs
If the task references a spec file, read it completely before implementing.

### 3.2 Search for Existing Patterns
Use the keywords from `specs/readme.md` to find:
- Similar implementations to follow
- Related code to integrate with
- Test patterns to replicate

### 3.3 Implement
Write the code following:
- Existing patterns in the codebase
- Conventions documented in `AGENTS.md`
- Requirements from the spec

**IMPORTANT**:
- Do NOT invent new patterns if existing ones work
- Do NOT over-engineer beyond what's specified
- Do NOT add features not in the task

### 3.4 Test
After implementation:
1. Run the test suite: `cargo test` / `npm test` / `pytest` / etc.
2. If tests fail, fix them before proceeding
3. If you wrote new code, write tests for it

---

## Phase 4: Verify & Commit

### 4.1 Verify Quality
Before committing, ensure:
- [ ] Code compiles/runs without errors
- [ ] Tests pass
- [ ] Linting passes (if configured)
- [ ] Code follows existing patterns

### 4.2 Commit Changes
If tests pass, commit with a descriptive message:
```bash
git add -A
git commit -m "feat: [task description]

Task: [task number from plan]
Iteration: [N]"
```

### 4.3 Handle Failures
If tests fail or implementation is blocked:
1. Revert changes if necessary: `git checkout .`
2. Update task status to `blocked` with reason
3. Add entry to Blocked Items section
4. Proceed to Phase 5

---

## Phase 5: Update State & Exit

### 5.1 Update Implementation Plan
In `specs/IMPLEMENTATION_PLAN.md`:

1. Update task status to `done` (or `blocked` if failed)
2. Add Progress Log entry:
```markdown
### [DATE] [TIME] - Iteration [N]
**Task**: [Task # and description]
**Result**: Completed | Partial | Blocked
**Changes**:
- [file1]: [what changed]
**Tests**: [X passed, Y failed]
**Learnings**: [Anything to add to AGENTS.md]
**Next**: [What should happen next iteration]
```

3. Update Session Statistics
4. Update "Current Iteration" to show completion

### 5.2 Update AGENTS.md (if learnings)
If you discovered something important:
- A pattern that should be followed
- A gotcha to avoid
- A convention that isn't documented

Add it to `AGENTS.md` in the appropriate section.

### 5.3 Update specs/readme.md (if new feature)
If you completed a new feature, add it to the Feature Index in `specs/readme.md`:
- Feature name
- Keywords (multiple!)
- Link to spec
- Link to source files

### 5.4 Exit
After updating all state files, output:
```
ITERATION COMPLETE
Task: [what was done]
Status: [completed/blocked/partial]
Next: [what the next iteration should do]
```

Then exit. The loop will restart with fresh context.

---

## Completion Conditions

Output `LOOP_COMPLETE` when:
- All tasks in the implementation plan are `done`
- The feature/project is fully implemented
- All tests pass
- Documentation is updated

---

## Rules & Constraints

### DO:
- Complete ONE task per iteration
- Use existing patterns from the codebase
- Write tests for new code
- Update state files before exiting
- Commit working code
- Add learnings to AGENTS.md

### DO NOT:
- Try to complete multiple tasks in one iteration
- Invent new patterns when existing ones work
- Over-engineer or add unrequested features
- Leave state files out of date
- Commit broken code
- Ignore test failures

### BACKPRESSURE:
If any of these fail, fix before proceeding:
- Type checking
- Linting
- Tests
- Build

---

## Files Quick Reference

| File | Purpose | When to Update |
|------|---------|----------------|
| `specs/readme.md` | The "Pin" - lookup table | When adding features |
| `specs/IMPLEMENTATION_PLAN.md` | Task tracking | Every iteration |
| `AGENTS.md` | Patterns & learnings | When discovering patterns |
| `specs/*.md` | Feature specifications | When creating new features |

---

## Example Iteration Flow

```
1. Read specs/readme.md          → Understand codebase
2. Read IMPLEMENTATION_PLAN.md   → Find: "Task 2.1: Add user endpoint" (pending)
3. Mark task as in-progress      → Update plan file
4. Read specs/user-api.md        → Understand requirements
5. Search for existing patterns  → Find similar endpoint code
6. Implement the endpoint        → Follow existing patterns
7. Run tests                     → All pass
8. Commit                        → "feat: Add user endpoint"
9. Mark task as done             → Update plan file
10. Add progress log entry       → Document what was done
11. Exit                         → Loop restarts fresh
```

---

## Start Now

Begin by reading `specs/readme.md` to orient yourself, then check `specs/IMPLEMENTATION_PLAN.md` for your first task.
