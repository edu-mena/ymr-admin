import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Loader2, AlertCircle, UserCog, X, Mail, Phone, MapPin, Building, Calendar, Search } from "lucide-react";
import { getUsers, getUserDetails, updateUserStatus, type User } from "@/services/adminApi";
import { useSearch } from "@/context/SearchContext";

export default function UsersPage() {
  const queryClient = useQueryClient();

  // FIX: usar o SearchContext em vez de estado local
  const { query, filters } = useSearch();

  // Debounce da query vinda do contexto
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userAction, setUserAction] = useState<"view" | "activate" | "deactivate" | null>(null);
  const [userDetails, setUserDetails] = useState<User | null>(null);

  const perPage = 20;

  // Reset página quando pesquisa ou filtros mudam
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, filters.status]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['adminUsers', page, debouncedQuery, filters.status],
    queryFn: () => {
      const isActive = filters.status === undefined || filters.status === 'all'
        ? undefined
        : filters.status === 'active';
      return getUsers(perPage, (page - 1) * perPage, debouncedQuery || undefined, isActive);
    },
    retry: 2,
  });

  const { data: userDetailsQuery } = useQuery({
    queryKey: ['userDetails', selectedUser?.id],
    queryFn: () => selectedUser ? getUserDetails(selectedUser.id) : null,
    enabled: !!selectedUser && userAction === 'view',
  });

  useEffect(() => {
    if (userDetailsQuery?.data) {
      setUserDetails(userDetailsQuery.data);
    }
  }, [userDetailsQuery]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ userId, isActive }: { userId: string; isActive: boolean }) => {
      return updateUserStatus(userId, isActive);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      setSelectedUser(null);
      setUserAction(null);
      setUserDetails(null);
    },
  });

  const users = data?.data || [];
  const totalUsers = data?.pagination?.total || 0;
  const totalPages = Math.ceil(totalUsers / perPage);

  const handleStatusChange = (isActive: boolean) => {
    if (!selectedUser) return;
    setUserAction(isActive ? "activate" : "deactivate");
  };

  const confirmStatusChange = () => {
    if (!selectedUser || !userAction) return;
    const isActive = userAction === "activate";
    updateStatusMutation.mutate({ userId: selectedUser.id, isActive });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('pt-AO', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Carregando usuários...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <span className="ml-3 text-destructive">Erro: {(error as Error).message}</span>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="ml-4">
          Tentar Novamente
        </Button>
      </div>
    );
  }

  const displayUser = userDetails || selectedUser;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Users</h1>
        <p className="page-subtitle">Manage platform users and accounts.</p>
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b bg-muted/30">
                <th className="p-4 font-medium">User</th>
                <th className="p-4 font-medium">Phone</th>
                <th className="p-4 font-medium">Company</th>
                <th className="p-4 font-medium">Country</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Last Login</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-xs font-bold overflow-hidden shrink-0">
                          {u.avatar_url ? (
                            <img src={u.avatar_url} alt={u.name} className="w-full h-full object-cover" />
                          ) : (
                            u.name?.charAt(0).toUpperCase() || '?'
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{u.phone || '—'}</td>
                    <td className="p-4">{u.company || '—'}</td>
                    <td className="p-4">{u.country || '—'}</td>
                    <td className="p-4">
                      <StatusBadge status={u.is_active ? 'active' : 'inactive'} />
                    </td>
                    <td className="p-4 text-muted-foreground text-xs">
                      {u.last_login ? formatDate(u.last_login) : 'Never'}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedUser(u); setUserAction("view"); setUserDetails(null); }}>
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setSelectedUser(u); handleStatusChange(!u.is_active); }}
                          className={u.is_active ? "text-warning" : "text-success"}
                        >
                          <UserCog className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No users found</p>
                    {debouncedQuery && (
                      <p className="text-xs mt-1">No results for "<strong>{debouncedQuery}</strong>"</p>
                    )}
                    <p className="text-xs mt-2">Total in database: {totalUsers}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between p-4 border-t">
          <p className="text-sm text-muted-foreground">
            Showing {users.length} of {totalUsers} users
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm">Page {page} of {totalPages || 1}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={!!selectedUser} onOpenChange={() => { setSelectedUser(null); setUserAction(null); setUserDetails(null); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center justify-between">
              <span>
                {userAction === "view" && "User Details"}
                {userAction === "activate" && "Activate User"}
                {userAction === "deactivate" && "Deactivate User"}
              </span>
              {displayUser && (
                <Badge variant={displayUser.is_active ? "default" : "secondary"}>
                  {displayUser.is_active ? "Active" : "Inactive"}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>Complete user information from database</DialogDescription>
          </DialogHeader>

          {displayUser && userAction === "view" && (
            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-2xl font-bold overflow-hidden shrink-0">
                  {displayUser.avatar_url ? (
                    <img src={displayUser.avatar_url} alt={displayUser.name} className="w-full h-full object-cover" />
                  ) : (
                    displayUser.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold">{displayUser.name}</h3>
                  <p className="text-muted-foreground">{displayUser.email}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {displayUser.position && <Badge variant="outline"><Building className="h-3 w-3 mr-1" />{displayUser.position}</Badge>}
                    {displayUser.company && <Badge variant="outline">{displayUser.company}</Badge>}
                    <Badge variant={displayUser.preferred_contact_method === 'email' ? "default" : "secondary"}>
                      <Mail className="h-3 w-3 mr-1" />{displayUser.preferred_contact_method}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2"><Phone className="h-4 w-4" />Contact</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{displayUser.phone || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="font-mono text-xs">{displayUser.email}</span></div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2"><MapPin className="h-4 w-4" />Location</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">City</span><span>{displayUser.city || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Country</span><span>{displayUser.country || '—'}</span></div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2"><Building className="h-4 w-4" />Professional</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Company</span><span>{displayUser.company || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Position</span><span>{displayUser.position || '—'}</span></div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4" />Timeline</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Created</span><span className="text-xs">{formatDate(displayUser.created_at)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Last Login</span><span className="text-xs">{displayUser.last_login ? formatDate(displayUser.last_login) : 'Never'}</span></div>
                  </div>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t">
                <Button variant="outline" onClick={() => { setSelectedUser(null); setUserAction(null); setUserDetails(null); }}>
                  <X className="h-4 w-4 mr-2" />Close
                </Button>
                <Button variant={displayUser.is_active ? "destructive" : "default"} onClick={() => handleStatusChange(!displayUser.is_active)}>
                  {displayUser.is_active ? "Deactivate" : "Activate"}
                </Button>
              </DialogFooter>
            </div>
          )}

          {(userAction === "activate" || userAction === "deactivate") && (
            <div className="space-y-4">
              <Alert variant={userAction === "activate" ? "default" : "destructive"}>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {userAction === "activate"
                    ? `Activate ${displayUser?.name}?`
                    : `Deactivate ${displayUser?.name}?`}
                </AlertDescription>
              </Alert>
              <DialogFooter>
                <Button variant="outline" onClick={() => setUserAction(null)} disabled={updateStatusMutation.isPending}>Cancel</Button>
                <Button variant={userAction === "activate" ? "default" : "destructive"} onClick={confirmStatusChange} disabled={updateStatusMutation.isPending}>
                  {updateStatusMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  {userAction === "activate" ? "Activate" : "Deactivate"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}