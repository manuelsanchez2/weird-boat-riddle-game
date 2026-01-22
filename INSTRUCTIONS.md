
# Stormy Seas — Game Rules & Mechanics (LLM-Oriented Summary)

## Overview
Stormy Seas is a single-player, logic-based sliding puzzle game by ThinkFun. The objective is to navigate **your red boat** through a grid of canals to reach the **harbor exit** at the bottom of the board. The puzzle is solved by sliding canal tiles (called *sliders*) horizontally or vertically to create a navigable path.

The game emphasizes **spatial reasoning, planning, and reversible movement**.

---

## Components
- **Game Board**: Fixed frame with an 8x8 grid of movable canal sliders.
- **Sliders (Canal Tiles)**:
  - Can be moved **only horizontally or vertically**.
  - Cannot rotate.
  - Each slider has a fixed orientation (horizontal or vertical).
- **Boats**:
  - **Red Boat**: The player-controlled boat.
  - **Blocking Boats**: Other colored boats that obstruct paths.
- **Side Channels**:
  - Wide vertical channels on the sides of the board.
  - Only the **red boat** may enter these channels.
- **Puzzle Cards**:
  - Define the starting configuration.
  - Include difficulty level and sometimes encoded solution steps.

---

## Objective
Move the **red boat** from its starting position to the **exit channel** at the bottom of the board.

To solve a puzzle:
- You **must turn the red boat around** at least once in most challenges.
- Turning requires sufficient free space in a channel.

---

## Boat Movement Rules
- Boats move **only along open canals**.
- Boats **cannot move diagonally**.
- Boats maintain their **initial orientation** (horizontal or vertical).
- Boats slide continuously until blocked by:
  - Another boat
  - A wall
  - The end of a canal

---

## Slider (Canal Tile) Rules
- Sliders can move **left/right** or **up/down**, depending on their orientation.
- Moving a boat may cause **multiple sliders to shift simultaneously**.
- Sliders **cannot overlap**.
- Once the game begins:
  - Blocking boats **must keep their original orientation**.
  - Only sliders may reposition canals.

---

## Turning the Red Boat
- Turning (changing direction) is only possible:
  - Inside **side channels**
  - Or in sufficiently wide canal spaces
- Only the **red boat** may turn in side channels.
- Turning is often mandatory to solve puzzles.

---

## Side Channels
- Act as passing lanes and turning zones.
- Allow boats to bypass each other **without moving sliders**, but:
  - Entry is restricted to **specific, color-marked sliders**.
  - Only the red boat may enter.

---

## Puzzle Cards Encoding (Optional)
Some cards encode solutions using compact notation:

- Directions:
  - `U` = Up
  - `D` = Down
  - `L` = Left
  - `R` = Right
- Turns:
  - `@` = Turn 90° counterclockwise
  - `@@` = Turn 180°
- Numbers refer to **row-indexed sliders**
- Example: `3L2` → Move slider in row 3 left by 2 units

This encoding is **not required** for gameplay but useful for automated solvers.

---

## Difficulty Levels
- Beginner → Intermediate → Advanced → Expert
- Later puzzles require:
  - Deep multi-step planning
  - Temporary regressions
  - Efficient use of side channels

---

## Core Mechanics Summary (for Implementation)
- Grid-based sliding puzzle
- Deterministic movement
- Constraint-based pathfinding
- Reversible but stateful board
- No randomness
- Single solution per puzzle

---

## Key Design Insight
Stormy Seas is not about moving boats directly to the goal, but about **restructuring the environment** so that movement becomes possible.

The player solves the puzzle by:
1. Creating space
2. Turning the red boat
3. Re-aligning canals
4. Executing the final path

---

## Recommended Abstractions for AI/Game Engine
- `Board`
- `Slider`
- `Boat`
- `CanalGraph`
- `Move`
- `Turn`
- `PuzzleState`
- `GoalState`

---

End of document.
