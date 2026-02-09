#!/usr/bin/env bash
#
# Ralph Clarify Phase
# Phase 1 of the Huntley Methodology: Requirements Discovery
#
# This script guides you through generating specifications by having
# the AI interview you about requirements. The output is saved to
# .claude/clarify-session.md and can be converted to specs.
#
# Usage: ./scripts/clarify.sh [feature-name]
#

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

FEATURE_NAME="${1:-new-feature}"
SESSION_DIR=".claude"
SESSION_FILE="$SESSION_DIR/clarify-session-$(date +%Y%m%d-%H%M%S).md"

# Create session directory
mkdir -p "$SESSION_DIR"

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║${NC}         ${GREEN}Ralph Clarify - Requirements Discovery${NC}            ${BLUE}║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Feature:${NC} $FEATURE_NAME"
echo -e "${YELLOW}Session:${NC} $SESSION_FILE"
echo ""

# Create the clarify prompt
CLARIFY_PROMPT=$(cat <<'EOF'
# Requirements Discovery Session

You are conducting a requirements discovery interview. Your goal is to understand
what the user wants to build thoroughly before any implementation begins.

## Your Approach

1. **Ask 5-10 structured questions** to understand:
   - What problem is being solved?
   - Who are the users?
   - What are the core requirements?
   - What are the constraints?
   - What does success look like?

2. **Dig deeper** on ambiguous answers. Don't accept vague requirements.

3. **Identify edge cases** and ask about them.

4. **Summarize understanding** periodically to confirm alignment.

5. **Document everything** in a structured format.

## Output Format

After the interview, create a specification document with:
- Overview
- Requirements (numbered, specific)
- Technical constraints
- Success criteria
- Open questions

## Begin

Start by asking the user to describe what they want to build, then interview them
systematically to gather complete requirements.

---

User wants to build: FEATURE_PLACEHOLDER

Begin the interview:
EOF
)

# Replace placeholder
CLARIFY_PROMPT="${CLARIFY_PROMPT//FEATURE_PLACEHOLDER/$FEATURE_NAME}"

# Save initial prompt
echo "$CLARIFY_PROMPT" > "$SESSION_FILE"

echo -e "${GREEN}Starting clarification session...${NC}"
echo ""
echo "This will start an interactive session with the AI."
echo "The AI will interview you to understand your requirements."
echo "When done, it will generate a specification draft."
echo ""
echo -e "${YELLOW}Tips:${NC}"
echo "  - Be specific in your answers"
echo "  - Ask for clarification if questions are unclear"
echo "  - Say 'summarize' to get a summary"
echo "  - Say 'done' when finished to generate the spec"
echo ""

# Start interactive session
echo -e "${BLUE}Starting Claude session...${NC}"
echo ""

# Run Claude interactively with the clarify prompt
cat "$SESSION_FILE" | claude

echo ""
echo -e "${GREEN}Session complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Review the generated spec in the conversation"
echo "  2. Copy it to: specs/${FEATURE_NAME}.md"
echo "  3. Update specs/readme.md with the new feature entry"
echo "  4. Create implementation plan: specs/plans/${FEATURE_NAME}-plan.md"
echo "  5. Run: ./scripts/start-ralph.sh"
