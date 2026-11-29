---
version: alpha
name: Notion marketing site (reconstructed draft)
description: Reconstructed from the rendered notion.com home, product/ai, pricing and templates pages at 1440px and 390px on 29 Nov 2026. Values come from computed styles that match Notion's public "tatami" custom properties.
colors:
  primary: "#000000"
  foreground-primary: "#000000f2"
  foreground-body: "#000000e5"
  foreground-muted: "#0000008a"
  foreground-inverse: "#ffffff"
  background-primary: "#ffffff"
  background-secondary: "#f6f5f4"
  border-regular: "#00000014"
  border-card: "#0000001a"
  gray-500: "#78736f"
  accent-blue: "#0075de"
  accent-blue-subtle: "#f2f9ff"
typography:
  sans:
    fontFamily: NotionInter
  display:
    fontFamily: Die Grotesk
    fontSize: 80px
    lineHeight: 80px
    fontWeight: 500
  display-mobile:
    fontFamily: Die Grotesk
    fontSize: 40px
    lineHeight: 40px
    fontWeight: 600
  heading-section:
    fontFamily: Die Grotesk
    fontSize: 54px
    lineHeight: 56px
    fontWeight: 500
  heading-card:
    fontFamily: Die Grotesk
    fontSize: 22px
    lineHeight: 28px
    fontWeight: 700
  body-large:
    fontFamily: Die Grotesk
    fontSize: 18px
    lineHeight: 28px
    fontWeight: 400
  body:
    fontFamily: NotionInter
    fontSize: 16px
    lineHeight: 24px
    fontWeight: 400
  label:
    fontFamily: Die Grotesk
    fontSize: 16px
    lineHeight: 24px
    fontWeight: 500
  nav:
    fontFamily: Die Grotesk
    fontSize: 14px
    lineHeight: 20px
    fontWeight: 420
  caption:
    fontFamily: Die Grotesk
    fontSize: 13px
    lineHeight: 20px
    fontWeight: 420
rounded:
  sm: 8px
  md: 12px
  full: 9999px
spacing:
  "4": 4px
  "8": 8px
  "12": 12px
  "16": 16px
  "24": 24px
  "32": 32px
  "48": 48px
  "64": 64px
  gutter: 28px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.foreground-inverse}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  button-secondary:
    backgroundColor: "{colors.background-secondary}"
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
---

# Notion marketing site — reconstructed draft

## Overview

Reconstructed draft from the rendered public site, not from Notion's source. The site sells a workspace product. It presents near-black text on white, warm light-gray surfaces, black pill buttons, and product mockups in place of decoration.

## Colors

Text is black at different opacities rather than separate gray hexes: about 95% for headings, 90% for body and 54% for secondary copy. Surfaces use a warm gray (Warm Sand, `background-secondary`) instead of a cool gray. Borders are black at 8–10% opacity. Blue appears only inside product mockups and links, not on marketing calls to action.

## Typography

Two families: Die Grotesk for marketing headings, body-large copy, navigation and buttons; NotionInter for product UI and long body text. Display headings drop to half size and gain weight (500 to 600) on mobile. Small text uses the variable weight 420 instead of 400.

## Layout

A 12-column grid with a 28px gutter. Sections are separated by large vertical gaps; feature rows place a short medium-weight title over two lines of muted copy, three across on desktop.

## Shapes

Every button is a full pill. Cards and mockup windows use 12px corners; small controls and menu items use 8px.

## Components

Primary action: black pill with white text. Secondary action: Warm Sand pill with black text, placed right after the primary action. Both share the same 16px medium label and padding.
