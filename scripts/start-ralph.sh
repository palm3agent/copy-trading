#!/usr/bin/env bash
#
# Ralph Loop Starter
# Implements Geoffrey Huntley's Ralph Wiggum methodology
#
# Usage: ./scripts/start-ralph.sh [options]
#
# Options:
#   --attended     Run with user oversight (default)
#   --unattended   Run fully autonomous (dangerous!)
#   --max N        Maximum iterations (default: 100)
#   --agent NAME   Agent to use: claude, kiro, gemini (default: claude)
#   --dry-run      Test without executing
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Defaults
MODE="attended"
MAX_ITERATIONS=100
AGENT="claude"
DRY_RUN=false
PROMPT_FILE="PROMPT.md"

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --attended)
            MODE="attended"
            shift
            ;;
        --unattended)
            MODE="unattended"
            shift
            ;;
        --max)
            MAX_ITERATIONS="$2"
            shift 2
            ;;
        --agent)
            AGENT="$2"
            shift 2
            ;;
        --dry-run)
            DRY_RUN=true
            shift
            ;;
        --prompt)
            PROMPT_FILE="$2"
            shift 2
            ;;
        -h|--help)
            echo "Ralph Loop Starter - Huntley Methodology"
            echo ""
            echo "Usage: ./scripts/start-ralph.sh [options]"
            echo ""
            echo "Options:"
            echo "  --attended     Run with user oversight (default)"
            echo "  --unattended   Run fully autonomous"
            echo "  --max N        Maximum iterations (default: 100)"
            echo "  --agent NAME   Agent: claude, kiro, gemini (default: claude)"
            echo "  --prompt FILE  Prompt file (default: PROMPT.md)"
            echo "  --dry-run      Test without executing"
            echo "  -h, --help     Show this help"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            exit 1
            ;;
    esac
done

# Header
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║${NC}           ${GREEN}Ralph Loop - Huntley Methodology${NC}                 ${BLUE}║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Verify prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

# Check for required files
if [[ ! -f "$PROMPT_FILE" ]]; then
    echo -e "${RED}ERROR: $PROMPT_FILE not found${NC}"
    echo "Create a PROMPT.md file or specify one with --prompt"
    exit 1
fi

if [[ ! -f "specs/readme.md" ]]; then
    echo -e "${RED}ERROR: specs/readme.md not found${NC}"
    echo "Run: mkdir -p specs && cp specs/templates/... specs/"
    exit 1
fi

if [[ ! -f "specs/IMPLEMENTATION_PLAN.md" ]]; then
    echo -e "${RED}ERROR: specs/IMPLEMENTATION_PLAN.md not found${NC}"
    echo "Create an implementation plan first"
    exit 1
fi

# Check git status
if [[ ! -d ".git" ]]; then
    echo -e "${YELLOW}WARNING: Not a git repository. Checkpointing disabled.${NC}"
    echo "Consider: git init && git add -A && git commit -m 'Initial commit'"
fi

echo -e "${GREEN}✓ Prerequisites OK${NC}"
echo ""

# Display configuration
echo -e "${BLUE}Configuration:${NC}"
echo "  Mode:            $MODE"
echo "  Max Iterations:  $MAX_ITERATIONS"
echo "  Agent:           $AGENT"
echo "  Prompt File:     $PROMPT_FILE"
echo "  Dry Run:         $DRY_RUN"
echo ""

# Confirm if unattended
if [[ "$MODE" == "unattended" ]]; then
    echo -e "${RED}WARNING: Unattended mode will run autonomously!${NC}"
    echo -e "${RED}This will make changes to your codebase without confirmation.${NC}"
    read -p "Are you sure? (yes/no): " confirm
    if [[ "$confirm" != "yes" ]]; then
        echo "Aborted."
        exit 0
    fi
fi

# Function to run a single iteration
run_iteration() {
    local iteration=$1
    echo ""
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}Iteration $iteration of $MAX_ITERATIONS${NC}"
    echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"

    if [[ "$DRY_RUN" == true ]]; then
        echo -e "${YELLOW}[DRY RUN] Would execute: cat $PROMPT_FILE | $AGENT${NC}"
        return 0
    fi

    # Execute based on agent
    case $AGENT in
        claude)
            cat "$PROMPT_FILE" | claude --dangerously-skip-permissions
            ;;
        kiro)
            cat "$PROMPT_FILE" | kiro-cli chat --no-interactive --trust-all-tools
            ;;
        gemini)
            cat "$PROMPT_FILE" | gemini
            ;;
        *)
            # Use ralph orchestrator for other agents
            ralph run -a "$AGENT" -P "$PROMPT_FILE" --max-iterations 1
            ;;
    esac

    return $?
}

# Check for completion
check_completion() {
    if grep -q "LOOP_COMPLETE" specs/IMPLEMENTATION_PLAN.md 2>/dev/null; then
        return 0
    fi

    # Check if all tasks are done
    local pending=$(grep -c "| pending |" specs/IMPLEMENTATION_PLAN.md 2>/dev/null || echo "0")
    local in_progress=$(grep -c "| in-progress |" specs/IMPLEMENTATION_PLAN.md 2>/dev/null || echo "0")

    if [[ "$pending" == "0" && "$in_progress" == "0" ]]; then
        return 0
    fi

    return 1
}

# Main loop
echo -e "${GREEN}Starting Ralph Loop...${NC}"
echo ""

iteration=0
while [[ $iteration -lt $MAX_ITERATIONS ]]; do
    iteration=$((iteration + 1))

    # Check for completion before running
    if check_completion; then
        echo ""
        echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║                    LOOP COMPLETE!                          ║${NC}"
        echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
        echo ""
        echo "All tasks completed in $((iteration - 1)) iterations."
        exit 0
    fi

    # Run iteration
    run_iteration $iteration
    exit_code=$?

    # In attended mode, pause for review
    if [[ "$MODE" == "attended" ]]; then
        echo ""
        echo -e "${YELLOW}Iteration $iteration complete.${NC}"
        read -p "Continue to next iteration? (y/n/q): " choice
        case $choice in
            n|N)
                echo "Pausing. Run again to continue."
                exit 0
                ;;
            q|Q)
                echo "Quitting."
                exit 0
                ;;
        esac
    fi

    # Small delay between iterations
    sleep 2
done

echo ""
echo -e "${YELLOW}Maximum iterations ($MAX_ITERATIONS) reached.${NC}"
echo "Run again to continue, or check specs/IMPLEMENTATION_PLAN.md for status."
