#!/usr/bin/env bash
#
# Ralph Plan Phase
# Phase 2 of the Huntley Methodology: Convert Specs to Implementation Plan
#
# This script takes a specification file and generates a detailed
# implementation plan with tasks sized for single Ralph iterations.
#
# Usage: ./scripts/plan.sh <spec-file>
#

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

if [[ -z "$1" ]]; then
    echo -e "${RED}Usage: ./scripts/plan.sh <spec-file>${NC}"
    echo ""
    echo "Example: ./scripts/plan.sh specs/user-auth.md"
    exit 1
fi

SPEC_FILE="$1"
SPEC_NAME=$(basename "$SPEC_FILE" .md)

if [[ ! -f "$SPEC_FILE" ]]; then
    echo -e "${RED}ERROR: Spec file not found: $SPEC_FILE${NC}"
    exit 1
fi

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║${NC}         ${GREEN}Ralph Plan - Implementation Planning${NC}              ${BLUE}║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Spec File:${NC} $SPEC_FILE"
echo ""

# Create the planning prompt
PLAN_PROMPT=$(cat <<EOF
# Implementation Planning Session

You are creating an implementation plan for the following specification.
Your goal is to break down the spec into discrete, atomic tasks that can
each be completed in a single Ralph loop iteration.

## Guidelines

1. **Task Sizing**: Each task should be completable in one context window
   - If a task seems too large, break it down further
   - A good task: "Add validation to user registration endpoint"
   - Too large: "Implement user authentication system"

2. **Dependencies**: Order tasks so dependencies come first
   - Foundation tasks before features
   - Core logic before edge cases
   - Implementation before tests (or TDD: tests before implementation)

3. **Phases**: Group tasks into logical phases
   - Phase 1: Foundation/Setup
   - Phase 2: Core Implementation
   - Phase 3: Testing
   - Phase 4: Polish/Documentation

4. **Testing**: Include explicit testing tasks
   - Unit tests for each component
   - Integration tests for workflows
   - Edge case tests

5. **Documentation**: Include documentation updates
   - Update specs/readme.md
   - Add inline code comments
   - Update AGENTS.md with patterns

## Output Format

Generate a complete implementation plan in this exact format:

\`\`\`markdown
# Implementation Plan: [Feature Name]

> **Spec**: [Link to spec]
> **Status**: Ready
> **Created**: [Date]

## Summary
[One sentence describing what this plan achieves]

## Prerequisites
- [ ] [Prerequisite 1]
- [ ] [Prerequisite 2]

## Task Breakdown

### Phase 1: Foundation
| # | Task | Status | Notes | Files |
|---|------|--------|-------|-------|
| 1.1 | [Specific task] | pending | | |

### Phase 2: Core Implementation
| # | Task | Status | Notes | Files |
|---|------|--------|-------|-------|
| 2.1 | [Specific task] | pending | | |

### Phase 3: Testing
| # | Task | Status | Notes | Files |
|---|------|--------|-------|-------|
| 3.1 | [Specific task] | pending | | |

### Phase 4: Polish & Documentation
| # | Task | Status | Notes | Files |
|---|------|--------|-------|-------|
| 4.1 | [Specific task] | pending | | |

## Verification Checklist
- [ ] All tests pass
- [ ] specs/readme.md updated
- [ ] Code follows existing patterns
\`\`\`

## Specification to Plan

$(cat "$SPEC_FILE")

---

Now generate the implementation plan:
EOF
)

# Save prompt for reference
mkdir -p .claude
echo "$PLAN_PROMPT" > ".claude/plan-prompt-${SPEC_NAME}.md"

echo -e "${GREEN}Generating implementation plan...${NC}"
echo ""

# Run Claude to generate the plan
echo "$PLAN_PROMPT" | claude --dangerously-skip-permissions

echo ""
echo -e "${GREEN}Plan generation complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Review the generated plan above"
echo "  2. Copy it to: specs/IMPLEMENTATION_PLAN.md"
echo "  3. Adjust task sizes if needed (each should be ~1 iteration)"
echo "  4. Run: ./scripts/start-ralph.sh"
