import { Bell, Search, ChevronDown, X, SlidersHorizontal } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSearch, type SearchFilters } from "@/context/SearchContext";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export function TopBar() {
  const { admin, logout } = useAuth();
  const {
    query,
    setQuery,
    filters,
    setFilter,
    clearFilters,
    availableFilters,
    placeholder,
  } = useSearch();

  const activeFilterCount = availableFilters.filter(
    key => {
      const val = filters[key as keyof SearchFilters];
      return val !== undefined && val !== 'all';
    }
  ).length;

  return (
    <header className="h-16 border-b border-border bg-card flex items-center gap-3 px-4 lg:px-6 shrink-0 overflow-hidden">

      {/* Sidebar trigger */}
      <SidebarTrigger className="shrink-0" />

      {/* Search input */}
      <div className="relative flex-1 min-w-0 max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={cn(
            "pl-9 h-9 bg-background border-border transition-all",
            query && "ring-2 ring-primary/20 border-primary",
            query ? "pr-8" : "pr-3"
          )}
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Filters button — só aparece se houver filtros disponíveis */}
      {availableFilters.length > 0 && (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "shrink-0 h-9 gap-2 transition-colors",
                activeFilterCount > 0 && "border-primary text-primary bg-primary/5 hover:bg-primary/10"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-sm">Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold rounded-full bg-primary text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" sideOffset={8} className="w-72 p-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold">Filters</p>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="space-y-3">

              {availableFilters.includes('category') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Category</label>
                  <Select
                    value={filters.category || 'all'}
                    onValueChange={(v) => setFilter('category', v === 'all' ? undefined : v)}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="EPIs">EPIs</SelectItem>
                      <SelectItem value="Ferramentas">Ferramentas</SelectItem>
                      <SelectItem value="Lubrificantes">Lubrificantes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {availableFilters.includes('brand') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Brand</label>
                  <Select
                    value={filters.brand || 'all'}
                    onValueChange={(v) => setFilter('brand', v === 'all' ? undefined : v)}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      <SelectItem value="3M">3M</SelectItem>
                      <SelectItem value="Delta Plus">Delta Plus</SelectItem>
                      <SelectItem value="UVEX">UVEX</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {availableFilters.includes('inStock') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Stock</label>
                  <Select
                    value={filters.inStock ? 'true' : 'all'}
                    onValueChange={(v) => setFilter('inStock', v === 'true' ? true : undefined)}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue placeholder="All Stock" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Stock</SelectItem>
                      <SelectItem value="true">In Stock Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {availableFilters.includes('status') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</label>
                  <Select
                    value={filters.status || 'all'}
                    onValueChange={(v) => setFilter('status', v === 'all' ? undefined : v as any)}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {availableFilters.includes('rfqStatus') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">RFQ Status</label>
                  <Select
                    value={filters.rfqStatus || 'all'}
                    onValueChange={(v) => setFilter('rfqStatus', v === 'all' ? undefined : v as any)}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="quoted">Quoted</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {availableFilters.includes('messageType') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Messages</label>
                  <Select
                    value={filters.messageType || 'all'}
                    onValueChange={(v) => setFilter('messageType', v as any)}
                  >
                    <SelectTrigger className="h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Messages</SelectItem>
                      <SelectItem value="unread">Unread</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

            </div>
          </PopoverContent>
        </Popover>
      )}

      {/* Spacer empurra user menu para a direita */}
      <div className="flex-1 hidden lg:block" />

      {/* Right: Notifications + User menu */}
      <div className="flex items-center gap-2 shrink-0">
        <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted transition-colors">
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                {admin?.name?.charAt(0) || 'A'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium leading-none mb-0.5">{admin?.name || 'Admin User'}</p>
                <p className="text-xs text-muted-foreground leading-none">{admin?.email || 'admin@hub.io'}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground hidden sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}