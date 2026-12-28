"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react"
import { SectionLabel } from "@/components/atoms/SectionLabel"
import { TemplateCard } from "@/components/molecules/TemplateCard"
import { Button } from "@/components/atoms/Button"
import { cn } from "@/lib/utils"
import { invitesContent } from "@/content/invites.content"
import { CATEGORY_LIST } from "@/assets/templates/core/fonts"
import type { EventCategory, WeddingSubcategory } from "@/assets/templates/core/types"
import { TEMPLATE_METADATA } from "@/assets/templates/registry/metadata"

export interface InvitesCatalogSectionProps {
  className?: string
}

type CategoryFilter = "all" | EventCategory
type SubcategoryFilter = "all" | WeddingSubcategory

const WEDDING_SUBCATEGORIES: { id: SubcategoryFilter; label: string }[] = [
  { id: "all", label: "All Weddings" },
  { id: "muslim", label: "Muslim" },
  { id: "indian", label: "Indian" },
  { id: "hindu", label: "Hindu" },
  { id: "christian", label: "Christian" },
  { id: "modern", label: "Modern" },
]

const ITEMS_PER_PAGE = 9

export function InvitesCatalogSection({ className }: InvitesCatalogSectionProps) {
  const { sectionLabel, heading, filterLabel, allLabel, empty } = invitesContent.catalog
  const [filter, setFilter] = React.useState<CategoryFilter>("all")
  const [subcategory, setSubcategory] = React.useState<SubcategoryFilter>("all")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [currentPage, setCurrentPage] = React.useState(1)

  const sectionRef = React.useRef<HTMLElement | null>(null)

  const categoryOptions = [
    { id: "all" as CategoryFilter, label: allLabel as string, count: TEMPLATE_METADATA.length },
    ...CATEGORY_LIST.map((category) => ({
      id: category.id as CategoryFilter,
      label: category.label as string,
      count: TEMPLATE_METADATA.filter((t) => t.category === category.id).length,
    })),
  ]

  // Filter templates based on Category, Subcategory, and Search query
  const filteredTemplates = React.useMemo(() => {
    let pool = TEMPLATE_METADATA

    // 1. Category Filter
    if (filter !== "all") {
      pool = pool.filter((t) => t.category === filter)
    }

    // 2. Subcategory Filter (applies to wedding templates)
    if (subcategory !== "all") {
      pool = pool.filter((t) => t.category === "wedding" && t.subcategory === subcategory)
    }

    // 3. Search Filter
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      pool = pool.filter((t) => {
        const matchesName = t.name.toLowerCase().includes(q)
        const matchesTagline = t.tagline.toLowerCase().includes(q)
        const matchesAesthetic = t.aesthetic.toLowerCase().includes(q)
        const matchesCategory = t.category.toLowerCase().includes(q)
        const matchesSubcategory = t.subcategory?.toLowerCase().includes(q) ?? false
        const matchesReveal = t.revealStyle.toLowerCase().includes(q)
        const matchesBadge = t.badge?.toLowerCase().includes(q) ?? false

        return (
          matchesName ||
          matchesTagline ||
          matchesAesthetic ||
          matchesCategory ||
          matchesSubcategory ||
          matchesReveal ||
          matchesBadge
        )
      })
    }

    return pool
  }, [filter, subcategory, searchQuery])

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1)
  }, [filter, subcategory, searchQuery])

  // Pagination calculation
  const totalPages = Math.ceil(filteredTemplates.length / ITEMS_PER_PAGE) || 1
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedTemplates = filteredTemplates.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    if (sectionRef.current) {
      const topOffset = sectionRef.current.getBoundingClientRect().top + window.scrollY - 80
      window.scrollTo({ top: topOffset, behavior: "smooth" })
    }
  }

  const handleResetFilters = () => {
    setFilter("all")
    setSubcategory("all")
    setSearchQuery("")
    setCurrentPage(1)
  }

  return (
    <section
      id="catalog"
      ref={sectionRef}
      className={cn("scroll-mt-20 bg-surface-primary py-16 lg:py-24", className)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-10 text-center">
          <SectionLabel text={sectionLabel} />
          <h2 className="mt-3 font-display text-h2 font-semibold text-text-primary">{heading}</h2>
        </div>

        {/* Search Bar */}
        <div className="mx-auto max-w-md mb-8">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by theme, religion, style (e.g. Muslim, Hindu, Nikah, Minimal)..."
              className="w-full rounded-full border border-border bg-surface-secondary/50 py-2.5 pl-10 pr-10 font-body text-sm text-text-primary placeholder:text-text-muted focus:border-brand-primary focus:bg-surface-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 text-text-muted hover:text-text-primary rounded-full hover:bg-surface-secondary transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Main Category Filter Tabs */}
        <div
          role="group"
          aria-label={filterLabel}
          className="mb-4 flex flex-wrap items-center justify-center gap-2"
        >
          {categoryOptions.map((option) => {
            const active = filter === option.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(option.id)
                  if (option.id === "birthday") {
                    setSubcategory("all")
                  }
                }}
                className={cn(
                  "h-10 rounded-full border-[1.5px] px-5 font-body text-sm font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer",
                  active
                    ? "border-brand-primary bg-brand-primary text-text-inverse shadow-xs"
                    : "border-border bg-surface-primary text-text-secondary hover:border-brand-primary/40 hover:text-text-primary"
                )}
              >
                {option.label} ({option.count})
              </button>
            )
          })}
        </div>

        {/* Wedding Sub-categories Filter (Show if category is 'all' or 'wedding') */}
        {filter !== "birthday" && (
          <div className="mb-10 flex flex-wrap items-center justify-center gap-1.5 pt-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-text-muted mr-1 hidden sm:inline">
              Wedding Styles:
            </span>
            {WEDDING_SUBCATEGORIES.map((sub) => {
              const active = subcategory === sub.id
              const count =
                sub.id === "all"
                  ? TEMPLATE_METADATA.filter((t) => t.category === "wedding").length
                  : TEMPLATE_METADATA.filter(
                      (t) => t.category === "wedding" && t.subcategory === sub.id
                    ).length

              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSubcategory(sub.id)}
                  className={cn(
                    "h-8 rounded-lg px-3 font-body text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer",
                    active
                      ? "bg-brand-primary-subtle text-brand-primary border border-brand-primary/30 font-bold"
                      : "bg-surface-secondary text-text-secondary hover:text-text-primary hover:bg-surface-secondary/80"
                  )}
                >
                  {sub.label} ({count})
                </button>
              )
            })}
          </div>
        )}

        {/* Results summary */}
        <div className="mb-6 flex items-center justify-between text-xs text-text-muted">
          <span>
            Showing{" "}
            <span className="font-bold text-text-primary">
              {filteredTemplates.length === 0
                ? "0"
                : `${startIndex + 1}–${Math.min(
                    startIndex + ITEMS_PER_PAGE,
                    filteredTemplates.length
                  )}`}
            </span>{" "}
            of <span className="font-bold text-text-primary">{filteredTemplates.length}</span>{" "}
            templates
          </span>

          {(searchQuery || filter !== "all" || subcategory !== "all") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-brand-primary font-semibold hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Templates Grid */}
        {paginatedTemplates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedTemplates.map((template) => (
              <TemplateCard key={template.id} template={template} livePreview />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-border bg-surface-secondary/40 gap-4">
            <p className="font-body text-body text-text-secondary">{empty}</p>
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              Clear search & filters
            </Button>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Previous
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                const active = currentPage === page
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    className={cn(
                      "h-9 w-9 rounded-lg font-body text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                      active
                        ? "bg-brand-primary text-text-inverse shadow-xs"
                        : "bg-surface-primary text-text-secondary hover:bg-surface-secondary border border-border"
                    )}
                  >
                    {page}
                  </button>
                )
              })}
            </div>

            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
