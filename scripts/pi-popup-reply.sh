#!/usr/bin/env bash
# tmux popup draft buffer for pi — opens a floating editor, pastes into calling pane on exit

# Remember the pane that launched this popup
TARGET_PANE=$(tmux display-message -p '#{pane_id}')
FILE="/tmp/pi-reply-${TARGET_PANE//%/}.txt"

# Pre-seed with existing content if pi already has text in editor
# (optional — removes old draft)
> "$FILE"

# Open floating editor. Use $VISUAL/$EDITOR, fallback to vi
${VISUAL:-${EDITOR:-vi}} "$FILE"

# On exit, if file has content, paste it into the original pi pane
if [ -s "$FILE" ]; then
    # Load into tmux buffer and paste into target pane
    tmux load-buffer -b pi-reply "$FILE"
    tmux paste-buffer -b pi-reply -t "$TARGET_PANE"
fi

# Clean up
rm -f "$FILE"
