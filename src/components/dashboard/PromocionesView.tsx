import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Tag, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { searchProducts, type Product } from "@/api/SalesApi";
import { getCurrentUser } from "@/api/AuthApi";
import {
  getPromociones, createPromocion, updatePromocion, setEstadoPromocion, deletePromocion,
  describirPromocion,
  type Promocion, type PromocionRequest, type TipoPromocion,
} from "@/api/PromocionesApi";
import { useDebounce, formatBs } from "./VenderDetalles";
import { ImagenProducto, EtiquetaPromo, PrecioPromo } from "./PromocionComunes";

interface Formulario {
  nombre: string;
  producto: { idproducto: number; nombre: string; precio_venta: number; imagen: string | null } | null;
  tipo: TipoPromocion;
  lleva: string;
  paga: string;
  valor: string;
  cantidad_minima: string;
  fecha_inicio: string;
  fecha_fin: string;
  activa: boolean;
}

const VACIO: Formulario = {
  nombre: "", producto: null, tipo: "NXM", lleva: "2", paga: "1", valor: "",
  cantidad_minima: "1", fecha_inicio: "", fecha_fin: "", activa: true,
};

const TIPOS: { value: TipoPromocion; label: string }[] = [
  { value: "NXM", label: "Lleva N, paga M (2x1, 3x2...)" },
  { value: "PORCENTAJE", label: "Descuento en porcentaje (%)" },
  { value: "MONTO", label: "Descuento en Bs por unidad" },
];

const formatearFecha = (f: string | null) => (f ? f.split("-").reverse().join("/") : "");

const textoVigencia = (p: Promocion) => {
  if (p.fecha_inicio && p.fecha_fin) return `Del ${formatearFecha(p.fecha_inicio)} al ${formatearFecha(p.fecha_fin)}`;
  if (p.fecha_inicio) return `Desde el ${formatearFecha(p.fecha_inicio)}`;
  if (p.fecha_fin) return `Hasta el ${formatearFecha(p.fecha_fin)}`;
  return "Sin fecha límite";
};

const estadoPromo = (p: Promocion) => {
  if (p.estado === 1) return { texto: "Pausada", variante: "secondary" as const };
  if (p.vigente) return { texto: "Vigente", variante: "default" as const };
  const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "America/La_Paz" });
  if (p.fecha_inicio && p.fecha_inicio > hoy) return { texto: "Programada", variante: "outline" as const };
  return { texto: "Vencida", variante: "destructive" as const };
};

export function PromocionesView() {
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState("");
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [editando, setEditando] = useState<Promocion | null>(null);
  const [form, setForm] = useState<Formulario>(VACIO);
  const [guardando, setGuardando] = useState(false);
  const [porEliminar, setPorEliminar] = useState<Promocion | null>(null);

  // Búsqueda de producto dentro del formulario
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<Product[]>([]);
  const [buscando, setBuscando] = useState(false);
  const busquedaDebounced = useDebounce(busqueda, 500);

  const esAdmin = getCurrentUser()?.rol?.toLowerCase() === "admin";

  const cargar = async () => {
    try {
      setCargando(true);
      setPromociones(await getPromociones());
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  useEffect(() => {
    if (busquedaDebounced.trim().length < 2) {
      setResultados([]);
      return;
    }
    let vigente = true;
    setBuscando(true);
    searchProducts(busquedaDebounced)
      .then((r) => vigente && setResultados(r))
      .catch(() => vigente && setResultados([]))
      .finally(() => vigente && setBuscando(false));
    return () => {
      vigente = false;
    };
  }, [busquedaDebounced]);

  const abrirNueva = () => {
    setEditando(null);
    setForm(VACIO);
    setBusqueda("");
    setResultados([]);
    setDialogoAbierto(true);
  };

  const abrirEdicion = (p: Promocion) => {
    setEditando(p);
    setForm({
      nombre: p.nombre,
      producto: { idproducto: p.idproducto, nombre: p.producto_nombre, precio_venta: p.precio_venta, imagen: p.imagen },
      tipo: p.tipo,
      lleva: String(p.lleva ?? 2),
      paga: String(p.paga ?? 1),
      valor: p.valor !== null ? String(p.valor) : "",
      cantidad_minima: String(p.cantidad_minima || 1),
      fecha_inicio: p.fecha_inicio || "",
      fecha_fin: p.fecha_fin || "",
      activa: p.estado === 0,
    });
    setBusqueda("");
    setResultados([]);
    setDialogoAbierto(true);
  };

  const datosCalculo = {
    tipo: form.tipo,
    lleva: Number(form.lleva),
    paga: Number(form.paga),
    valor: Number(form.valor),
    cantidad_minima: Number(form.cantidad_minima) || 1,
  };

  const validar = (): string | null => {
    if (!form.nombre.trim()) return "Ingrese el nombre de la promoción";
    if (!form.producto) return "Seleccione un producto";
    if (form.tipo === "NXM") {
      const lleva = Number(form.lleva);
      const paga = Number(form.paga);
      if (!Number.isInteger(lleva) || !Number.isInteger(paga) || paga < 1) return "Las cantidades deben ser números enteros";
      if (paga >= lleva) return "La cantidad que paga debe ser menor a la que lleva";
    } else {
      const valor = Number(form.valor);
      if (!(valor > 0)) return "El descuento debe ser mayor a 0";
      if (form.tipo === "PORCENTAJE" && valor >= 100) return "El porcentaje debe ser menor a 100";
      if (form.tipo === "MONTO" && valor >= form.producto.precio_venta)
        return `El descuento por unidad debe ser menor al precio (Bs ${formatBs(form.producto.precio_venta)})`;
      const minima = Number(form.cantidad_minima);
      if (!Number.isInteger(minima) || minima < 1) return "La cantidad mínima debe ser un entero mayor a 0";
    }
    if (form.fecha_inicio && form.fecha_fin && form.fecha_fin < form.fecha_inicio)
      return "La fecha de fin no puede ser anterior a la de inicio";
    return null;
  };

  const guardar = async () => {
    const error = validar();
    if (error) {
      toast({ title: "Revise los datos", description: error, variant: "destructive" });
      return;
    }
    const datos: PromocionRequest = {
      nombre: form.nombre.trim(),
      idproducto: form.producto!.idproducto,
      tipo: form.tipo,
      lleva: form.tipo === "NXM" ? Number(form.lleva) : null,
      paga: form.tipo === "NXM" ? Number(form.paga) : null,
      valor: form.tipo === "NXM" ? null : Number(form.valor),
      cantidad_minima: form.tipo === "NXM" ? Number(form.lleva) : Number(form.cantidad_minima),
      fecha_inicio: form.fecha_inicio || null,
      fecha_fin: form.fecha_fin || null,
      estado: form.activa ? 0 : 1,
    };
    try {
      setGuardando(true);
      if (editando) await updatePromocion(editando.idpromocion, datos);
      else await createPromocion(datos);
      toast({ title: editando ? "Promoción actualizada" : "Promoción creada", description: datos.nombre });
      setDialogoAbierto(false);
      await cargar();
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" });
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (p: Promocion, activa: boolean) => {
    try {
      const actualizada = await setEstadoPromocion(p.idpromocion, activa);
      setPromociones((prev) => prev.map((x) => (x.idpromocion === p.idpromocion ? actualizada : x)));
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" });
    }
  };

  const eliminar = async () => {
    if (!porEliminar) return;
    try {
      await deletePromocion(porEliminar.idpromocion);
      setPromociones((prev) => prev.filter((x) => x.idpromocion !== porEliminar.idpromocion));
      toast({ title: "Promoción eliminada", description: porEliminar.nombre });
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" });
    } finally {
      setPorEliminar(null);
    }
  };

  const filtradas = promociones.filter((p) => {
    const t = filtro.trim().toLowerCase();
    return !t || p.nombre.toLowerCase().includes(t) || p.producto_nombre.toLowerCase().includes(t);
  });

  const ejemplo = form.producto !== null && validar() === null;

  return (
    <div className="space-y-4 md:space-y-6">
      <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
            <Tag className="h-5 w-5" /> Promociones
          </CardTitle>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar promoción o producto"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="pl-9 w-full sm:w-64"
              />
            </div>
            {esAdmin && (
              <Button onClick={abrirNueva} className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Nueva promoción
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {cargando ? (
            <p className="text-center text-sm text-muted-foreground py-8">Cargando promociones...</p>
          ) : filtradas.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <p className="text-sm text-muted-foreground">
                {promociones.length === 0 ? "Todavía no hay promociones." : "Ninguna promoción coincide con la búsqueda."}
              </p>
              {esAdmin && promociones.length === 0 && (
                <Button variant="outline" onClick={abrirNueva}>
                  <Plus className="h-4 w-4 mr-2" /> Crear la primera promoción
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {filtradas.map((p) => {
                const estado = estadoPromo(p);
                return (
                  <article key={p.idpromocion} className="flex flex-col overflow-hidden rounded-lg border bg-card">
                    <div className="relative border-b">
                      <ImagenProducto imagen={p.imagen} nombre={p.producto_nombre}
                        className={`h-44 p-3 ${p.vigente ? "" : "opacity-50"}`} />
                      <EtiquetaPromo promo={p} className="absolute left-3 top-3 text-lg" />
                      <Badge variant={estado.variante} className="absolute right-3 top-3">{estado.texto}</Badge>
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-4">
                      <h3 className="font-semibold leading-snug break-words">{p.nombre}</h3>
                      {p.nombre !== p.producto_nombre && (
                        <p className="text-sm text-muted-foreground break-words">{p.producto_nombre}</p>
                      )}
                      <PrecioPromo promo={p} precio={p.precio_venta} className="mt-1 text-lg" />
                      <p className="text-sm">{describirPromocion(p)}</p>
                      <p className="text-xs text-muted-foreground">{textoVigencia(p)}</p>
                    </div>
                    {esAdmin && (
                      <div className="flex items-center justify-between border-t px-4 py-2">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <Switch checked={p.estado === 0} onCheckedChange={(v) => cambiarEstado(p, v)}
                            aria-label={`Activar ${p.nombre}`} />
                          {p.estado === 0 ? "Activa" : "Pausada"}
                        </label>
                        <div className="flex">
                          <Button variant="ghost" size="icon" onClick={() => abrirEdicion(p)}
                            aria-label={`Editar ${p.nombre}`}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setPorEliminar(p)}
                            aria-label={`Eliminar ${p.nombre}`} className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
        <DialogContent className="max-w-[95vw] md:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editando ? "Editar promoción" : "Nueva promoción"}</DialogTitle>
            <DialogDescription>
              La promoción se aplica sola en Vender cuando el producto alcanza la cantidad indicada.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="promo-nombre">Nombre</Label>
              <Input id="promo-nombre" placeholder="Ej: 2x1 en Paracetamol" value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
            </div>

            <div className="space-y-1.5">
              <Label>Producto</Label>
              {form.producto ? (
                <div className="flex items-center gap-3 rounded-md border p-2">
                  <ImagenProducto imagen={form.producto.imagen} nombre={form.producto.nombre}
                    className="h-20 w-20 flex-shrink-0 rounded-md border p-1" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium break-words">{form.producto.nombre}</p>
                    <p className="text-sm text-muted-foreground">Bs {formatBs(form.producto.precio_venta)} c/u</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, producto: null })}>
                    Cambiar
                  </Button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Buscar producto por nombre o código" value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)} className="pl-9" />
                  </div>
                  {buscando && <p className="text-xs text-muted-foreground">Buscando...</p>}
                  {resultados.length > 0 && (
                    <div className="max-h-72 overflow-y-auto rounded-md border divide-y">
                      {resultados.map((r) => (
                        <button key={r.idproducto} type="button"
                          className="flex w-full items-center gap-3 px-2 py-2 text-left text-sm hover:bg-muted"
                          onClick={() => {
                            setForm({
                              ...form,
                              producto: { idproducto: r.idproducto, nombre: r.nombre, precio_venta: r.precio_venta, imagen: r.imagen },
                              nombre: form.nombre || r.nombre,
                            });
                            setBusqueda("");
                            setResultados([]);
                          }}>
                          <ImagenProducto imagen={r.imagen} nombre={r.nombre}
                            className="h-14 w-14 flex-shrink-0 rounded-md border p-0.5" />
                          <span className="min-w-0">
                            <span className="block font-medium break-words">{r.nombre}</span>
                            <span className="block text-xs text-muted-foreground">
                              Bs {formatBs(r.precio_venta)}, stock {r.stock}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {!buscando && busquedaDebounced.trim().length >= 2 && resultados.length === 0 && (
                    <p className="text-xs text-muted-foreground">No se encontraron productos.</p>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Tipo de promoción</Label>
              <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v as TipoPromocion })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TIPOS.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {form.tipo === "NXM" ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="promo-lleva">Lleva (unidades)</Label>
                  <Input id="promo-lleva" type="number" min="2" step="1" value={form.lleva}
                    onChange={(e) => setForm({ ...form, lleva: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="promo-paga">Paga (unidades)</Label>
                  <Input id="promo-paga" type="number" min="1" step="1" value={form.paga}
                    onChange={(e) => setForm({ ...form, paga: e.target.value })} />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="promo-valor">{form.tipo === "PORCENTAJE" ? "Descuento (%)" : "Descuento por unidad (Bs)"}</Label>
                  <Input id="promo-valor" type="number" min="0" step={form.tipo === "PORCENTAJE" ? "1" : "0.01"}
                    value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="promo-minima">Desde (unidades)</Label>
                  <Input id="promo-minima" type="number" min="1" step="1" value={form.cantidad_minima}
                    onChange={(e) => setForm({ ...form, cantidad_minima: e.target.value })} />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="promo-inicio">Desde (opcional)</Label>
                <Input id="promo-inicio" type="date" value={form.fecha_inicio}
                  onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="promo-fin">Hasta (opcional)</Label>
                <Input id="promo-fin" type="date" value={form.fecha_fin}
                  onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })} />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-md border p-3">
              <Label htmlFor="promo-activa" className="cursor-pointer">Activa</Label>
              <Switch id="promo-activa" checked={form.activa}
                onCheckedChange={(v) => setForm({ ...form, activa: v })} />
            </div>

            {ejemplo && (
              <div className="space-y-1.5">
                <Label>Así se verá en Vender</Label>
                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <ImagenProducto imagen={form.producto!.imagen} nombre={form.producto!.nombre}
                    className="h-20 w-20 flex-shrink-0 rounded-md border p-1" />
                  <div className="min-w-0 space-y-1">
                    <EtiquetaPromo promo={datosCalculo} />
                    <p className="text-sm font-medium break-words">{form.nombre}</p>
                    <PrecioPromo promo={datosCalculo} precio={form.producto!.precio_venta} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogoAbierto(false)} disabled={guardando}>Cancelar</Button>
            <Button onClick={guardar} disabled={guardando}>
              {guardando ? "Guardando..." : editando ? "Guardar cambios" : "Crear promoción"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={porEliminar !== null} onOpenChange={(o) => !o && setPorEliminar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar la promoción?</AlertDialogTitle>
            <AlertDialogDescription>
              "{porEliminar?.nombre}" dejará de aplicarse en Vender. Las ventas ya hechas con esta promoción no cambian.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={eliminar} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
