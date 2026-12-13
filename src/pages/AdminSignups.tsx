import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from 'convex/react';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { api } from '../../convex/_generated/api';
import type { Doc } from '../../convex/_generated/dataModel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type Registration = Doc<'certificationPreRegistrations'>;

const STATUSES = [
  { value: 'new', label: 'Nuevo' },
  { value: 'contacted', label: 'Contactado' },
  { value: 'enrolled', label: 'Inscrito' },
  { value: 'not-interested', label: 'No interesado' },
] as const;

const STATUS_BADGE: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  new: 'destructive',
  contacted: 'secondary',
  enrolled: 'default',
  'not-interested': 'outline',
};

// Each signup form writes its own `source`; group them so the list reads by intent.
function signupKind(source: string): string {
  if (source === 'whop-webhook') return 'Pago Whop';
  if (source === 'whop-modal') return 'Checkout Whop';
  if (source === 'service-waitlist-modal') return 'Lista de espera (servicio)';
  if (source.startsWith('webinar-landing')) return 'Lista de espera (webinar)';
  if (source.includes('whitelist')) return 'Whitelist';
  if (source.startsWith('/certificacion-pilates')) return 'Pre-registro';
  return source;
}

const formatDate = (ms: number) =>
  new Date(ms).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });

const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency }).format(amount);

const Stat = ({ label, value }: { label: string; value: number | string }) => (
  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
    </CardHeader>
    <CardContent className="text-3xl font-bold tabular-nums">{value}</CardContent>
  </Card>
);

const Empty = ({ loading, children }: { loading: boolean; children: React.ReactNode }) => (
  <TableRow>
    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
      {loading ? 'Cargando…' : children}
    </TableCell>
  </TableRow>
);

const AdminSignups: React.FC = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admint') || '' : '';
  const auth = token ? { token } : 'skip';

  const registrations = useQuery(
    api.certificationPreRegistrations.listPreRegistrations,
    token ? { token, limit: 1000 } : 'skip'
  );
  const payments = useQuery(api.whopPayments.listPayments, auth);
  const leads = useQuery(api.leads.list, token ? { token, limit: 1000 } : 'skip');
  const claims = useQuery(api.studioClaims.list, token ? { token, limit: 500 } : 'skip');

  const updateRegistration = useMutation(api.certificationPreRegistrations.updateStatus);
  const updateClaim = useMutation(api.studioClaims.updateStatus);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState('all');
  const [editing, setEditing] = useState<Registration | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const kinds = useMemo(
    () => [...new Set<string>((registrations ?? []).map((r) => signupKind(r.source)))].sort(),
    [registrations]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (registrations ?? []).filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (kindFilter !== 'all' && signupKind(r.source) !== kindFilter) return false;
      if (!q) return true;
      return [r.fullName, r.email, r.phone, r.city].some((f) => f.toLowerCase().includes(q));
    });
  }, [registrations, search, statusFilter, kindFilter]);

  const paidTotal = useMemo(() => {
    const completed = (payments ?? []).filter((p) => p.paymentStatus === 'completed');
    const currency = completed[0]?.currency ?? 'MXN';
    return formatMoney(completed.reduce((sum, p) => sum + p.amount, 0), currency);
  }, [payments]);

  const countBy = (status: string) => (registrations ?? []).filter((r) => r.status === status).length;

  const setStatus = async (r: Registration, status: string) => {
    const res = await updateRegistration({ token, id: r._id, status });
    if (res.success) toast.success(`${r.fullName}: ${STATUSES.find((s) => s.value === status)?.label}`);
    else toast.error(res.error ?? 'No se pudo actualizar');
  };

  const saveNotes = async () => {
    if (!editing) return;
    const res = await updateRegistration({
      token,
      id: editing._id,
      status: editing.status,
      notes: notesDraft,
    });
    if (res.success) {
      toast.success('Notas guardadas');
      setEditing(null);
    } else {
      toast.error(res.error ?? 'No se pudieron guardar las notas');
    }
  };

  const setClaimStatus = async (claim: Doc<'studioClaims'>, status: string) => {
    const res = await updateClaim({ token, id: claim._id, status, notes: claim.adminNotes });
    if (res.success) toast.success(`Solicitud de ${claim.name}: ${status}`);
    else toast.error(res.error ?? 'No se pudo actualizar');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/admin">
            <Button variant="ghost" size="icon" aria-label="Volver al dashboard">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Inscripciones y listas de espera</h1>
            <p className="text-gray-600">Pre-registros del curso, pagos, leads y solicitudes de estudios</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat label="Inscripciones totales" value={registrations?.length ?? '–'} />
          <Stat label="Nuevas sin contactar" value={registrations ? countBy('new') : '–'} />
          <Stat label="Inscritas" value={registrations ? countBy('enrolled') : '–'} />
          <Stat label={`Pagos (${payments?.length ?? 0})`} value={payments ? paidTotal : '–'} />
        </div>

        <Tabs defaultValue="registrations">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="registrations">Curso ({registrations?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="payments">Pagos ({payments?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="leads">Leads ({leads?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="claims">Estudios ({claims?.length ?? 0})</TabsTrigger>
          </TabsList>

          <TabsContent value="registrations" className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <Input
                placeholder="Buscar nombre, email, teléfono o ciudad"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="md:max-w-sm bg-white"
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="md:w-48 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={kindFilter} onValueChange={setKindFilter}>
                <SelectTrigger className="md:w-56 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  {kinds.map((k) => (
                    <SelectItem key={k} value={k}>{k}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead>Ciudad / cohorte</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Experiencia</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Notas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <Empty loading={registrations === undefined}>
                      {registrations?.length ? 'Ningún resultado con estos filtros' : 'Todavía no hay inscripciones'}
                    </Empty>
                  ) : (
                    filtered.map((r) => (
                      <TableRow key={r._id}>
                        <TableCell className="whitespace-nowrap text-sm">{formatDate(r.submittedAt)}</TableCell>
                        <TableCell className="font-medium">{r.fullName}</TableCell>
                        <TableCell className="text-sm">
                          <a href={`mailto:${r.email}`} className="block hover:underline">{r.email}</a>
                          {r.phone && (
                            <a
                              href={`https://wa.me/${r.phone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="block text-muted-foreground hover:underline"
                            >
                              {r.phone}
                            </a>
                          )}
                        </TableCell>
                        <TableCell className="text-sm">
                          {r.city}
                          {r.selectedCohort && (
                            <span className="block text-muted-foreground">{r.selectedCohort}</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm" title={r.source}>{signupKind(r.source)}</TableCell>
                        <TableCell className="text-sm">{r.experienceLevel}</TableCell>
                        <TableCell>
                          <Select value={r.status} onValueChange={(s) => setStatus(r, s)}>
                            <SelectTrigger className="w-36 h-8">
                              <Badge variant={STATUS_BADGE[r.status] ?? 'outline'}>
                                <SelectValue />
                              </Badge>
                            </SelectTrigger>
                            <SelectContent>
                              {STATUSES.map((s) => (
                                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="max-w-64">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(r);
                              setNotesDraft(r.notes ?? '');
                            }}
                            className="text-left text-sm text-muted-foreground hover:text-foreground line-clamp-2"
                          >
                            {r.notes || 'Añadir nota'}
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Recibo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!payments?.length ? (
                    <Empty loading={payments === undefined}>Todavía no hay pagos</Empty>
                  ) : (
                    payments.map((p) => (
                      <TableRow key={p._id}>
                        <TableCell className="whitespace-nowrap text-sm">{formatDate(p.createdAt)}</TableCell>
                        <TableCell className="text-sm">
                          <span className="block font-medium">{p.fullName || '—'}</span>
                          <a href={`mailto:${p.email}`} className="text-muted-foreground hover:underline">{p.email}</a>
                        </TableCell>
                        <TableCell className="text-sm">{p.planName}</TableCell>
                        <TableCell className="tabular-nums">{formatMoney(p.amount, p.currency)}</TableCell>
                        <TableCell>
                          <Badge variant={p.paymentStatus === 'completed' ? 'default' : 'secondary'}>
                            {p.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{p.receiptId ?? '—'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="leads">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Recurso</TableHead>
                    <TableHead>Página</TableHead>
                    <TableHead>Visitas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!leads?.length ? (
                    <Empty loading={leads === undefined}>Todavía no hay leads</Empty>
                  ) : (
                    leads.map((l) => (
                      <TableRow key={l._id}>
                        <TableCell className="whitespace-nowrap text-sm">{formatDate(l.createdAt)}</TableCell>
                        <TableCell className="text-sm">
                          <a href={`mailto:${l.email}`} className="hover:underline">{l.email}</a>
                        </TableCell>
                        <TableCell className="text-sm">{l.lastMagnet}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{l.lastSource}</TableCell>
                        <TableCell className="tabular-nums">{l.touchpoints}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="claims">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Estudio</TableHead>
                    <TableHead>Solicitante</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Mensaje</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!claims?.length ? (
                    <Empty loading={claims === undefined}>Todavía no hay solicitudes de estudios</Empty>
                  ) : (
                    claims.map((c) => (
                      <TableRow key={c._id}>
                        <TableCell className="whitespace-nowrap text-sm">{formatDate(c.createdAt)}</TableCell>
                        <TableCell className="text-sm">
                          <Link
                            to={`/estudios-de-pilates/${c.studioCity}/${c.studioSlug}`}
                            className="font-medium hover:underline"
                          >
                            {c.studioName || c.studioSlug}
                          </Link>
                          <span className="block text-muted-foreground">{c.studioCity}</span>
                        </TableCell>
                        <TableCell className="text-sm">
                          <span className="block font-medium">{c.name}</span>
                          <a href={`mailto:${c.email}`} className="block text-muted-foreground hover:underline">{c.email}</a>
                          <span className="block text-muted-foreground">{c.phone}</span>
                        </TableCell>
                        <TableCell className="text-sm">{c.role}</TableCell>
                        <TableCell className="text-sm max-w-64">{c.message || '—'}</TableCell>
                        <TableCell>
                          <Select value={c.status} onValueChange={(s) => setClaimStatus(c, s)}>
                            <SelectTrigger className="w-32 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">pending</SelectItem>
                              <SelectItem value="approved">approved</SelectItem>
                              <SelectItem value="rejected">rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notas: {editing?.fullName}</DialogTitle>
          </DialogHeader>
          <Textarea rows={6} value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button onClick={saveNotes}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSignups;
