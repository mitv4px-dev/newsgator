/**
 * Property-Based Test: Trust Explanation Transparency
 * 
 * Feature: news-platform-clone
 * Property 10: Trust Explanation Transparency
 * 
 * For any article displayed to users, the trust engine should provide clear,
 * meaningful explanations for why the content should be trusted or questioned.
 * 
 * Validates: Requirements 2.5
 */

import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import * as fc from 'fast-check'
import TrustBadge from '@/components/TrustBadge'
import SourceAttribution from '@/components/SourceAttribution'

describe('Property 10: Trust Explanation Transparency', () => {
  describe('TrustBadge Component', () => {
    it('should display trust score for any valid score value', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          (trustScore) => {
            const { container } = render(
              <TrustBadge trustScore={trustScore} />
            )
            
            // Trust score should be visible
            expect(container.textContent).toContain(Math.round(trustScore).toString())
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should provide appropriate trust level labels for any score', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          (trustScore) => {
            const { container } = render(
              <TrustBadge trustScore={trustScore} />
            )
            
            // Should have a descriptive label
            const expectedLabels = ['Highly Trusted', 'Moderately Trusted', 'Limited Trust', 'Unverified']
            const hasLabel = expectedLabels.some(label => container.textContent?.includes(label))
            expect(hasLabel).toBe(true)
            
            // Label should match score range
            if (trustScore >= 80) {
              expect(container.textContent).toContain('Highly Trusted')
            } else if (trustScore >= 60) {
              expect(container.textContent).toContain('Moderately Trusted')
            } else if (trustScore >= 40) {
              expect(container.textContent).toContain('Limited Trust')
            } else {
              expect(container.textContent).toContain('Unverified')
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should show detailed explanation when clicked', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          fc.integer({ min: 1, max: 10 }),
          fc.constantFrom('verified', 'disputed', 'unverified'),
          (trustScore, confirmationCount, factCheckStatus) => {
            const { container, unmount } = render(
              <TrustBadge
                trustScore={trustScore}
                confirmationCount={confirmationCount}
                factCheckStatus={factCheckStatus as 'verified' | 'disputed' | 'unverified'}
              />
            )
            
            // Click the badge
            const badge = container.querySelector('button')
            expect(badge).toBeTruthy()
            fireEvent.click(badge!)
            
            // Explanation should appear - use getAllByText since multiple renders may exist
            const explanations = screen.getAllByText(/This score is based on:/i)
            expect(explanations.length).toBeGreaterThan(0)
            expect(screen.getAllByText(/Source reputation and track record/i).length).toBeGreaterThan(0)
            expect(screen.getAllByText(/Editorial standards/i).length).toBeGreaterThan(0)
            
            // Should show confirmation count
            expect(container.textContent).toContain(confirmationCount.toString())
            
            // Should mention fact-checking if verified
            if (factCheckStatus === 'verified') {
              expect(screen.getAllByText(/fact-checking verification/i).length).toBeGreaterThan(0)
            }
            
            // Cleanup
            unmount()
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should display confirmation count when provided', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 70, max: 100 }),
          fc.integer({ min: 2, max: 20 }),
          (trustScore, confirmationCount) => {
            const { container } = render(
              <TrustBadge
                trustScore={trustScore}
                confirmationCount={confirmationCount}
                showDetails={true}
              />
            )
            
            // Should show confirmation count in details
            if (confirmationCount > 1) {
              expect(container.textContent).toContain('sources confirm')
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should show fact-check verification badge when verified', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 70, max: 100 }),
          (trustScore) => {
            const { container } = render(
              <TrustBadge
                trustScore={trustScore}
                factCheckStatus="verified"
                showDetails={true}
              />
            )
            
            // Should show verified indicator
            expect(container.textContent).toContain('Fact-checked')
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('SourceAttribution Component', () => {
    it('should display all sources with clear attribution', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 3, maxLength: 30 }),
              domain: fc.webUrl(),
              reputation: fc.integer({ min: 0, max: 100 })
            }),
            { minLength: 1, maxLength: 5 }
          ),
          (sources) => {
            const { container } = render(
              <SourceAttribution sources={sources} />
            )
            
            // Should show "Source" or "Reported by X sources" label
            expect(container.textContent).toMatch(/Source|Reported by/i)
            
            // Should display source names
            sources.forEach(source => {
              expect(container.textContent).toContain(source.name)
            })
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should show confirmation count for multi-source articles', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 3, maxLength: 30 }),
              domain: fc.webUrl(),
              reputation: fc.integer({ min: 0, max: 100 })
            }),
            { minLength: 2, maxLength: 10 }
          ),
          (sources) => {
            const confirmationCount = sources.length
            const { container } = render(
              <SourceAttribution
                sources={sources}
                confirmationCount={confirmationCount}
              />
            )
            
            // Should indicate multiple sources
            expect(container.textContent).toContain('Reported by')
            expect(container.textContent).toContain(confirmationCount.toString())
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should handle compact mode for space-constrained displays', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 3, maxLength: 30 }),
              domain: fc.webUrl(),
              reputation: fc.integer({ min: 0, max: 100 })
            }),
            { minLength: 5, maxLength: 10 }
          ),
          (sources) => {
            const { container } = render(
              <SourceAttribution sources={sources} compact={true} />
            )
            
            // Should show first 3 sources
            const displayedSources = sources.slice(0, 3)
            displayedSources.forEach(source => {
              expect(container.textContent).toContain(source.name)
            })
            
            // Should show "+X more" if there are more sources
            if (sources.length > 3) {
              const remaining = sources.length - 3
              expect(container.textContent).toContain(`+${remaining} more`)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Trust Transparency Integration', () => {
    it('should provide consistent trust messaging across components', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          fc.integer({ min: 1, max: 10 }),
          fc.array(
            fc.record({
              name: fc.string({ minLength: 3, maxLength: 30 }),
              domain: fc.webUrl(),
              reputation: fc.integer({ min: 0, max: 100 })
            }),
            { minLength: 1, maxLength: 5 }
          ),
          (trustScore, confirmationCount, sources) => {
            // Render both components together
            const { container: badgeContainer } = render(
              <TrustBadge
                trustScore={trustScore}
                confirmationCount={confirmationCount}
                showDetails={true}
              />
            )
            
            const { container: sourceContainer } = render(
              <SourceAttribution
                sources={sources}
                confirmationCount={confirmationCount}
              />
            )
            
            // Both should reference the same confirmation count
            if (confirmationCount > 1) {
              expect(badgeContainer.textContent).toContain(confirmationCount.toString())
              expect(sourceContainer.textContent).toContain(confirmationCount.toString())
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should maintain transparency for low trust scores', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 39 }),
          fc.integer({ min: 0, max: 2 }),
          (trustScore, confirmationCount) => {
            const { container, unmount } = render(
              <TrustBadge
                trustScore={trustScore}
                confirmationCount={confirmationCount}
                factCheckStatus="unverified"
              />
            )
            
            // Should clearly indicate low trust
            expect(container.textContent).toMatch(/Limited Trust|Unverified/i)
            
            // Click to see explanation
            const badge = container.querySelector('button')
            fireEvent.click(badge!)
            
            // Should still provide explanation even for low scores - use getAllByText
            expect(screen.getAllByText(/This score is based on:/i).length).toBeGreaterThan(0)
            expect(screen.getAllByText(/Trust scores help you evaluate/i).length).toBeGreaterThan(0)
            
            // Cleanup
            unmount()
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should explain trust factors in user-friendly language', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          (trustScore) => {
            const { container } = render(
              <TrustBadge trustScore={trustScore} />
            )
            
            // Click to open explanation
            const badge = container.querySelector('button')
            fireEvent.click(badge!)
            
            // Should use clear, non-technical language
            const explanation = container.textContent || ''
            expect(explanation).toMatch(/reputation|track record|confirmations|standards/i)
            
            // Should provide helpful context
            expect(explanation).toContain('Trust scores help you evaluate')
            
            // Should not use overly technical jargon
            expect(explanation).not.toMatch(/algorithm|heuristic|coefficient/i)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Accessibility and Usability', () => {
    it('should provide accessible labels for screen readers', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          (trustScore) => {
            const { container } = render(
              <TrustBadge trustScore={trustScore} />
            )
            
            // Should have aria-label for accessibility
            const badge = container.querySelector('button')
            expect(badge).toHaveAttribute('aria-label')
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should allow closing explanation modal', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 100 }),
          (trustScore) => {
            const { container } = render(
              <TrustBadge trustScore={trustScore} />
            )
            
            // Open explanation
            const badge = container.querySelector('button')
            fireEvent.click(badge!)
            
            // Should show close button
            const closeBtn = screen.getByLabelText(/close explanation/i)
            expect(closeBtn).toBeInTheDocument()
            
            // Close explanation
            fireEvent.click(closeBtn)
            
            // Explanation should be hidden
            expect(screen.queryByText(/This score is based on:/i)).not.toBeInTheDocument()
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
