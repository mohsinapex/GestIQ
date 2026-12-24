---
name: "GestIQ Precision Dark"
description: "A restrained, high-contrast dark-mode design system for GestIQ, an AI-powered browser gesture control and spatial input workspace."
---

## Overview

GestIQ is a precision computer-vision interface built for clarity, low visual fatigue, and immediate spatial feedback. Designed for engineers, presenters, and power users operating browser-based hand and face tracking, the system pairs a deep obsidian-graphite canvas with neutral charcoal surfaces, subtle 1px hairline borders, and a restrained monochrome off-white accent. Shadows and gradients are avoided; hierarchy comes from tonal surface steps, crisp typography, and generous breathing room around the live camera feed.

## Colors

The palette anchors on a deep obsidian-graphite background (`#121316`) with neutral charcoal elevated containers (`#1B1B1F` / `#1F1F23` / `#292A2D`) and a crisp off-white primary accent (`#F1F0F4`) reserved for active navigation, primary camera actions, and key tracking indicators. Status colors (`success`, `warning`, `error`) are strictly semantic—used only for live hardware status dots and never decorative.

```yaml
colors:
  accent: "#D4D4D8"
  success: "#22C55E"
  on-success: "#052E16"
  warning: "#F59E0B"
  on-warning: "#451A03"
  light:
    primary: "#5D5E62"
    on-primary: "#FFFFFF"
    primary-container: "#D4D4D8"
    on-primary-container: "#5A5B5F"
    secondary: "#5E5E5F"
    on-secondary: "#FFFFFF"
    secondary-container: "#E1DFE0"
    on-secondary-container: "#636264"
    tertiary: "#655D58"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#DED2CC"
    on-tertiary-container: "#625A55"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF9FD"
    on-background: "#1B1B1F"
    surface: "#FAF9FD"
    surface-dim: "#DBD9DD"
    surface-bright: "#FAF9FD"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F7"
    surface-container: "#EFEDF1"
    surface-container-high: "#E9E7EC"
    surface-container-highest: "#E3E2E6"
    on-surface: "#1B1B1F"
    surface-variant: "#E2E2E6"
    on-surface-variant: "#45474A"
    outline: "#76777B"
    outline-variant: "#C6C6CA"
    inverse-surface: "#2F3034"
    inverse-on-surface: "#F2F0F4"
    inverse-primary: "#C6C6CA"
  dark:
    primary: "#F1F0F4"
    on-primary: "#2F3034"
    primary-container: "#D4D4D8"
    on-primary-container: "#5A5B5F"
    secondary: "#C8C6C7"
    on-secondary: "#303032"
    secondary-container: "#49494A"
    on-secondary-container: "#B9B8B9"
    tertiary: "#FBEEE8"
    on-tertiary: "#362F2B"
    tertiary-container: "#DED2CC"
    on-tertiary-container: "#625A55"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121316"
    on-background: "#E3E2E6"
    surface: "#121316"
    surface-dim: "#121316"
    surface-bright: "#38393C"
    surface-container-lowest: "#0D0E11"
    surface-container-low: "#1B1B1F"
    surface-container: "#1F1F23"
    surface-container-high: "#292A2D"
    surface-container-highest: "#343538"
    on-surface: "#E3E2E6"
    surface-variant: "#45474A"
    on-surface-variant: "#C6C6CA"
    outline: "#909094"
    outline-variant: "#45474A"
    inverse-surface: "#E3E2E6"
    inverse-on-surface: "#2F3034"
    inverse-primary: "#5D5E62"
```

## Typography

Three deliberate levels establish hierarchy without oversized headings or excessive uppercase: **Mona Sans** for page and section titles, **Commissioner** for dense, legible UI copy, and **Source Code Pro** for telemetry, coordinates, FPS, and timestamps. All numeric readouts use `tabular-nums`.

```yaml
typography:
  headline-lg:
    fontFamily: "Mona Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  headline-lg-mobile:
    fontFamily: "Mona Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Mona Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

A strict 8px spacing system (with a 4px half-step for compact control groups) governs all padding, gaps, and grid gutters. Desktop uses a compact 224px left navigation rail paired with a fluid main workspace (`16px`–`24px` gutters). Mobile (`390px`) collapses the sidebar into a fixed bottom navigation bar with safe-area padding and zero horizontal overflow.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`surface` -> `surface-container-low` -> `surface-container`) combined with crisp 1px hairline borders (`border-dark-outline-variant`). Drop shadows and background blurs are avoided on cards; overlays on the live camera feed use solid or high-opacity dark containers with 1px borders so telemetry remains legible over video without glassmorphism or neon glow.

## Shapes

Corners stay restrained and technical: `8px` for cards, camera frames, and toolbars; `6px`–`8px` for buttons and inputs; `9999px` for status indicators and toggle pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, mechanical, and restrained—100ms for hover and focus-ring feedback, 180ms for panel and drawer reveals. Nothing pulses or loops decoratively; only genuine live-camera indicators carry active state styling. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Technical, direct, and calm. No marketing buzzwords.
- **Capitalisation:** Sentence case for headings, buttons, and descriptions; title case only for top-level navigation items.
- **Action labels:** Verb-first and specific (`Start Webcam`, `Stop Webcam`, `Hide Landmarks`, `Export Drawing`, `Clear Drawing`).
- **Telemetry & numerals:** Always use `tabular-nums` for `FPS: 30`, `Hands detected: 1`, timestamps, and coordinates.
- **Empty & offline states:** State the current hardware/tracking status plainly and offer one clear next action.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Slider** → `@components/slider.html` — `slider-continuous`, `slider-discrete`, `slider-range`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
