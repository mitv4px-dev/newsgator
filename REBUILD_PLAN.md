# Framagz Clone - Complete Rebuild Plan

## Current Issues
Our implementation is NOT a pixel-perfect clone. Major differences:
- Wrong colors (using #000 instead of rgb(10,10,10))
- Wrong typography sizes (way too small)
- Wrong spacing and layout
- Missing animations and interactions
- Wrong background colors

## Exact Specifications from Real Site

### Colors
- **Primary Background**: `rgb(10, 10, 10)` - Very dark gray (not pure black)
- **Secondary Background**: `rgb(242, 239, 231)` - Cream/beige
- **Text on Dark**: `rgb(255, 255, 255)` - White
- **Text on Light**: `rgb(10, 10, 10)` - Dark gray
- **Accent Orange**: `rgb(255, 96, 56)`
- **Accent Red**: `rgb(254, 55, 17)`
- **Category Colors**: Various vibrant colors for different categories

### Typography
**Hero Section:**
- "TODAY'S UPDATE": Anton, 168.824px, line-height 168.824px, letter-spacing -5.06px
- Main article title: Anton, 86px, line-height 103.2px, letter-spacing -0.86px

**Section Titles:**
- "Happening Today!", "What's Hot In...": Inter, 32px, weight 600, line-height 38.4px, letter-spacing -1.3px

**Article Cards:**
- Large cards: Anton, 38px, line-height 45.6px
- Small cards: Anton, 24px, line-height 29.76px

**Body Text:**
- DM Sans for all body copy and metadata

### Layout
- Header: 60px height
- Full-width sections with proper padding
- Card-based layout with specific spacing

## Rebuild Strategy

### Phase 1: Global Styles
1. Update `app/globals.css` with exact colors as CSS variables
2. Set correct base font sizes and line heights
3. Add proper letter-spacing to headings

### Phase 2: Header Component
1. Exact 60px height
2. Correct background color rgb(10,10,10)
3. Proper logo sizing and spacing
4. Navigation with correct fonts

### Phase 3: Hero/Featured Section
1. Massive "TODAY'S UPDATE" title (168px!)
2. Large featured article title (86px)
3. Correct cream background
4. Proper spacing and padding

### Phase 4: Article Cards
1. Correct card sizes (38px and 24px titles)
2. Proper hover effects
3. Category badges with vibrant colors
4. Exact spacing between cards

### Phase 5: Animations & Interactions
1. Smooth transitions on hover
2. Scroll effects
3. Button interactions

## Implementation Order
1. ✅ Capture exact design data (DONE)
2. ⏳ Update global CSS with exact colors and typography
3. ⏳ Rebuild Header component
4. ⏳ Rebuild FeaturedSection component
5. ⏳ Rebuild ArticleCard component
6. ⏳ Rebuild CategorySection component
7. ⏳ Add animations and interactions
8. ⏳ Final pixel-perfect comparison

## Success Criteria
- Side-by-side comparison shows identical visual appearance
- All colors match exactly
- All font sizes match exactly
- All spacing matches exactly
- Hover effects and animations match
- Responsive behavior matches
