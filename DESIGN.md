---
name: Clinical Clarity
colors:
  surface: '#faf9fe'
  surface-dim: '#dad9df'
  surface-bright: '#faf9fe'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f4f3f8'
  surface-container: '#eeedf3'
  surface-container-high: '#e9e7ed'
  surface-container-highest: '#e3e2e7'
  on-surface: '#1a1b1f'
  on-surface-variant: '#414755'
  inverse-surface: '#2f3034'
  inverse-on-surface: '#f1f0f5'
  outline: '#717786'
  outline-variant: '#c1c6d7'
  surface-tint: '#005bc1'
  primary: '#0058bc'
  on-primary: '#ffffff'
  primary-container: '#0070eb'
  on-primary-container: '#fefcff'
  inverse-primary: '#adc6ff'
  secondary: '#006e28'
  on-secondary: '#ffffff'
  secondary-container: '#6ffb85'
  on-secondary-container: '#00732a'
  tertiary: '#894d00'
  on-tertiary: '#ffffff'
  tertiary-container: '#ac6300'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a41'
  on-primary-fixed-variant: '#004493'
  secondary-fixed: '#72fe88'
  secondary-fixed-dim: '#53e16f'
  on-secondary-fixed: '#002107'
  on-secondary-fixed-variant: '#00531c'
  tertiary-fixed: '#ffdcbf'
  tertiary-fixed-dim: '#ffb874'
  on-tertiary-fixed: '#2d1600'
  on-tertiary-fixed-variant: '#6a3b00'
  background: '#faf9fe'
  on-background: '#1a1b1f'
  surface-variant: '#e3e2e7'
typography:
  display:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 34px
    fontWeight: '700'
    lineHeight: 41px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  headline-lg-mobile:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 30px
  headline-md:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-margin: 20px
  gutter: 16px
  card-padding: 16px
  touch-target-min: 44px
---

## Brand & Style

The design system is engineered for high-stakes utility, prioritizing reliability and cognitive ease above all. The brand personality is clinical yet empathetic, functioning as a precise medical tool rather than a lifestyle accessory. It evokes a sense of calm control, reducing the anxiety often associated with medication management.

The aesthetic follows a **Corporate / Modern** direction with a focus on **Systematic Functionalism**. It leverages high whitespace, a restrained color palette, and clear visual signifiers to ensure the interface remains legible under stress or in low-light environments. Every element is designed to feel intentional, stable, and authoritative, fostering a deep sense of trust between the user and their health data.

## Colors

The palette is rooted in functional semantics, where color is used primarily to communicate status and urgency.

- **Primary (Medical Blue):** Used for primary actions, navigation, and active states. It represents the "system" and core functionality.
- **Success (Health Green):** Reserved exclusively for positive outcomes, such as "Dose Taken" or health goal completion.
- **Warning (Warning Amber):** Indicates "Snoozed" medications or upcoming windows that require attention but not immediate panic.
- **Error (Alert Red):** High-priority signal for "Missed" doses or critical health alerts.
- **Surface & Background:** The system uses a multi-layered gray scale. `#F2F2F7` serves as the base background to reduce eye strain, while pure white (`#FFFFFF`) is used for card surfaces to create a clear "lift" from the background.

## Typography

This design system utilizes **Atkinson Hyperlegible Next** for headlines to maximize readability for users with varying visual abilities—a critical requirement for a medical app. For body and UI labels, **Inter** provides a systematic, neutral framework that remains legible at small sizes.

- **Hierarchy:** Large, bold headlines are used to anchor screens and provide immediate context (e.g., "Morning Meds").
- **Contrast:** Ensure a minimum contrast ratio of 4.5:1 for all text. Primary labels should use a high-contrast dark gray (`#1C1C1E`) rather than pure black to improve long-form reading comfort.
- **Numeric Clarity:** When displaying dosage (e.g., "50mg"), use medium or semi-bold weights to ensure the quantity is never misread.

## Layout & Spacing

The layout is built on a **Fluid Grid** model with strict adherence to an 8px spacing scale. This ensures vertical rhythm and consistent alignment across varied device sizes.

- **Mobile:** A single-column layout is preferred for medication lists to maintain focus. Use 20px side margins to provide a comfortable "frame" for content.
- **Tablet/Desktop:** Content is centered in a max-width container (768px for tablet, 1140px for desktop). On wider screens, a two-column dashboard layout may be used, separating the "Daily Schedule" from "Health Insights."
- **Touch Targets:** All interactive elements (buttons, toggles, list items) must maintain a minimum height of 44px to accommodate users with limited dexterity.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and subtle **Ambient Shadows**. 

- **Level 0 (Background):** `#F2F2F7` - The base of the application.
- **Level 1 (Cards):** `#FFFFFF` - Used for primary content containers. These should have a very soft, diffused shadow (Offset: 0, 2; Blur: 8; Color: 0,0,0, 0.05) to separate them from the background without feeling "heavy."
- **Level 2 (Modals/Popovers):** `#FFFFFF` - Higher elevation with a more pronounced shadow to indicate temporary, focused interaction.
- **Active State:** When a card is tapped, it should briefly scale down (0.98x) to provide tactile feedback, reinforcing the "tool-like" nature of the interface.

## Shapes

The design system uses a **Rounded** shape language. This avoids the clinical "sharpness" of medical forms while maintaining a professional appearance.

- **Standard Elements:** Buttons and input fields use a 0.5rem (8px) radius.
- **Containers:** Content cards and modals use a 1rem (16px) radius to feel approachable and modern.
- **Status Pills:** Smaller indicators (e.g., "Daily Done") use a fully rounded (pill) shape to distinguish them from interactive buttons.

## Components

### Buttons
- **Primary:** Solid Medical Blue with white text. Used for "Confirm Dose" or "Add Medication."
- **Secondary:** Light blue background (`#E5F1FF`) with blue text. Used for "Snooze" or "Edit."
- **Tertiary:** Ghost style (no border/fill) with blue text. Used for "Cancel" or "View Details."

### Cards
Medication cards are the primary interface element. They must include:
- A clear icon or image of the pill/form.
- Large dosage text.
- High-contrast status labels (e.g., "Next: 8:00 PM" in Amber).

### Status Indicators
Use a combination of color and iconography to ensure accessibility for colorblind users. 
- **Taken:** Green checkmark icon.
- **Missed:** Red "X" icon.
- **Snoozed:** Amber clock icon.

### Input Fields
Inputs should have a clear 1px border. On focus, the border thickens to 2px in Primary Blue. Labels should always be visible (avoid placeholder-only labels) to ensure users don't lose context while typing complex medication names.

### Charts & Reporting
Use clean line graphs for adherence tracking. The X-axis should be clearly labeled with dates, and the Y-axis should represent percentage or frequency. Use the semantic color palette (Green for high adherence, Red for low) to provide instant visual feedback on health trends.