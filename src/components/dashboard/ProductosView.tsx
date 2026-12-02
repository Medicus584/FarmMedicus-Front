// components/ProductosView.tsx
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Edit,
  Package,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ChevronDown,
  ChevronUp,
  Filter,
  X,
  Info,
  Maximize2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { FormularioProductos } from "./FormularioProductos";
import {
  getUbicaciones,
  getCategorias,
  getLaboratorios,
  getFormasFarmaceuticas,
  buscarProductos,
  getAllProductos,
  getProductoById,
  deleteProducto,
  Producto,
  updateStockProducto,
  ProductoLote,
} from "@/api/ProductsApi";
import { nuevaClave } from "@/api/http";
import { getImageUrl } from "./VenderDetalles";

interface StockFormData {
  stockActual: number;
  cantidadAñadir: string;
  productoId: number;
  productoNombre: string;
  loteId: number;
  fechaVencimiento: string;
  fechaCompra: string;
  modoNuevoLote: boolean;
}

function formatDateToLocal(dateStr: string): string {
  if (!dateStr) return '';
  
  if (dateStr.includes('-')) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const [year, month, day] = parts;
      return `${day}/${month}/${year}`;
    }
  }
  
  try {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-ES', { timeZone: 'UTC' });
  } catch {
    return dateStr;
  }
}

// COMPONENTE: Visor de imágenes en tamaño completo (solo una X) - MEJORADO
// COMPONENTE: Visor de imágenes en tamaño completo - MEJORADO
function ImageViewer({ 
  images, 
  productName, 
  open, 
  onOpenChange,
  initialIndex = 0 
}: { 
  images: string[]; 
  productName: string; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  initialIndex?: number;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (open) {
      setCurrentIndex(initialIndex);
      setImageLoaded(false);
    }
  }, [open, initialIndex]);

  const goToPrevious = useCallback(() => {
    setCurrentIndex(prev => prev === 0 ? images.length - 1 : prev - 1);
    setImageLoaded(false);
  }, [images.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex(prev => prev === images.length - 1 ? 0 : prev + 1);
    setImageLoaded(false);
  }, [images.length]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goToPrevious();
    if (e.key === 'ArrowRight') goToNext();
    if (e.key === 'Escape') onOpenChange(false);
  }, [goToPrevious, goToNext, onOpenChange]);

  useEffect(() => {
    if (open) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, handleKeyDown]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black border-none [&>button]:hidden">
        <div className="relative w-full h-[90vh] flex items-center justify-center">
          {images.length > 0 && (
            <>
              {!imageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="h-12 w-12 animate-spin text-white/50" />
                </div>
              )}
              <div 
                className="flex items-center justify-center w-full h-full"
                style={{
                  padding: 'clamp(10px, 3vh, 40px)',
                }}
              >
                <img
                  src={images[currentIndex]}
                  alt={`${productName} - Imagen ${currentIndex + 1}`}
                  className="select-none"
                  style={{
                    width: 'auto',
                    height: 'auto',
                    maxWidth: 'min(90%, 1000px)',
                    maxHeight: 'min(85%, 800px)',
                    minWidth: 'min(50%, 300px)',
                    minHeight: 'min(50%, 300px)',
                    objectFit: 'contain',
                    opacity: imageLoaded ? 1 : 0,
                    transition: 'opacity 0.3s ease',
                    display: 'block',
                  }}
                  onLoad={() => setImageLoaded(true)}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://static.vecteezy.com/system/resources/previews/011/781/801/non_2x/medicine-3d-render-icon-illustration-png.png";
                    setImageLoaded(true);
                  }}
                />
              </div>
            </>
          )}

          {images.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={goToPrevious}
                className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full h-10 w-10 md:h-12 md:w-12"
              >
                <ChevronLeft className="h-6 w-6 md:h-8 md:w-8" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={goToNext}
                className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full h-10 w-10 md:h-12 md:w-12"
              >
                <ChevronRight className="h-6 w-6 md:h-8 md:w-8" />
              </Button>
            </>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            className="absolute top-2 right-2 md:top-4 md:right-4 bg-black/50 hover:bg-black/70 text-white rounded-full h-10 w-10 md:h-12 md:w-12 z-50"
          >
            <X className="h-6 w-6 md:h-8 md:w-8" />
          </Button>

          {images.length > 1 && (
            <>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentIndex(index);
                      setImageLoaded(false);
                    }}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      index === currentIndex ? "bg-white" : "bg-white/40 hover:bg-white/60"
                    }`}
                    aria-label={`Ir a imagen ${index + 1}`}
                  />
                ))}
              </div>
              <div className="absolute bottom-4 right-4 bg-black/50 text-white text-sm px-3 py-1.5 rounded-full">
                {currentIndex + 1} / {images.length}
              </div>
            </>
          )}

          <div className="absolute top-4 left-4 bg-black/50 text-white text-sm px-3 py-1.5 rounded-full max-w-[60%] truncate">
            {productName}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ImageCarouselProps {
  images: string[];
  productName: string;
  className?: string;
  onImageClick?: (index: number) => void;
}

export function ImageCarousel({
  images,
  productName,
  className = "",
  onImageClick,
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1,
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [images.length]);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleImageClick = () => {
    if (onImageClick) {
      onImageClick(currentIndex);
    }
  };

  if (!images || images.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 rounded cursor-pointer hover:bg-gray-200 transition-colors ${className}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleImageClick}
      >
        <Package className="h-10 w-10 text-gray-400" />
      </div>
    );
  }

  const goToPrevious = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(currentIndex === 0 ? images.length - 1 : currentIndex - 1);
  };

  const goToNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(currentIndex === images.length - 1 ? 0 : currentIndex + 1);
  };

  const goToSlide = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(index);
  };

  return (
    <div 
      className={`relative overflow-hidden rounded cursor-pointer group ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleImageClick}
    >
      <div className="relative aspect-square w-full">
        <img
          src={images[currentIndex]}
          alt={`${productName} - Imagen ${currentIndex + 1}`}
          className={`w-full h-full object-cover transition-all duration-300 ${
            isHovered ? 'scale-110' : 'scale-100'
          }`}
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://static.vecteezy.com/system/resources/previews/011/781/801/non_2x/medicine-3d-render-icon-illustration-png.png";
          }}
        />

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/50 rounded-full p-2">
            <Maximize2 className="h-5 w-5 text-white" />
          </div>
        </div>

        {images.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-1 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-all opacity-0 group-hover:opacity-100"
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-all opacity-0 group-hover:opacity-100"
              aria-label="Siguiente imagen"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={(e) => goToSlide(index, e)}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                index === currentIndex ? "bg-white" : "bg-white/50"
              }`}
              aria-label={`Ir a imagen ${index + 1}`}
            />
          ))}
        </div>
      )}

      {images.length > 1 && (
        <div className="absolute top-1 right-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded">
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

function LotesDesglose({ lotes }: { lotes: ProductoLote[], productName: string }) {
  const [expanded, setExpanded] = useState(false);

  if (!lotes || lotes.length === 0) {
    return <span className="text-xs text-muted-foreground">Sin lotes</span>;
  }

  const totalStock = lotes.reduce((sum, l) => sum + l.stock, 0);

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-primary">{totalStock}</span>
        <span className="text-xs text-muted-foreground">u.</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
          className="h-5 px-1"
        >
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          <span className="text-[10px] ml-0.5">{lotes.length}</span>
        </Button>
      </div>
      {expanded && (
        <div className="space-y-0.5 pl-2 border-l-2 border-primary/30">
          {lotes.map((lote, idx) => (
            <div key={idx} className="flex items-center gap-1 text-[10px]">
              <Badge variant="outline" className="text-[10px] px-1 py-0">
                L{idx + 1}
              </Badge>
              <span className="font-medium">{lote.stock}</span>
              <span className="text-muted-foreground">
                {formatDateToLocal(lote.fechaVencimiento)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DetallesProductoDialog({ 
  product,
  children
}: { 
  product: Producto;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div onClick={() => setOpen(true)} className="cursor-pointer">
        {children}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detalles del Producto</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-medium text-muted-foreground">Laboratorio</div>
                <div className="text-sm font-medium mt-0.5 break-words">{product.laboratorio || "—"}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground">Forma Farm.</div>
                <div className="text-sm font-medium mt-0.5 break-words">{product.forma_farmaceutica || "—"}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-medium text-muted-foreground">Productos Similares</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {product.productos_similares && product.productos_similares.length > 0 ? (
                    product.productos_similares.map((sim, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {sim.nombre}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground">Categorías</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {product.categorias && product.categorias.length > 0 ? (
                    product.categorias.map((cat, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {cat}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </div>
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-muted-foreground mb-1">Lotes</div>
              {product.lotes && product.lotes.length > 0 ? (
                <div className="space-y-1">
                  {product.lotes.map((lote, index) => (
                    <div
                      key={lote.idlote ?? index}
                      className="flex items-center justify-between gap-2 text-xs border rounded-md px-2 py-1.5"
                    >
                      <Badge variant="outline" className="text-[10px] px-1 py-0 shrink-0">
                        L{index + 1}
                      </Badge>
                      <span className="font-medium shrink-0">{lote.stock} u.</span>
                      <span className="text-muted-foreground text-right">
                        Compra: {lote.fechaCompra ? formatDateToLocal(lote.fechaCompra) : "—"}
                        {" · "}
                        Vence: {lote.fechaVencimiento ? formatDateToLocal(lote.fechaVencimiento) : "—"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">Sin lotes</span>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setOpen(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function FiltrosProductos({
  categorias,
  laboratorios,
  categoriaSeleccionada,
  laboratorioSeleccionado,
  onCategoriaChange,
  onLaboratorioChange,
  onClearFilters,
}: {
  categorias: string[];
  laboratorios: string[];
  categoriaSeleccionada: string;
  laboratorioSeleccionado: string;
  onCategoriaChange: (value: string) => void;
  onLaboratorioChange: (value: string) => void;
  onClearFilters: () => void;
}) {
  const [showFilters, setShowFilters] = useState(false);

  const hasFilters = categoriaSeleccionada || laboratorioSeleccionado;

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowFilters(!showFilters)}
        className="flex items-center gap-2 h-9"
      >
        <Filter className="h-4 w-4" />
        <span className="hidden sm:inline">Filtros</span>
        {hasFilters && (
          <Badge variant="secondary" className="ml-1 text-xs">
            Activos
          </Badge>
        )}
      </Button>

      {showFilters && (
        <div className="p-3 border rounded-md space-y-3 bg-background">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Filtros</span>
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="h-6 text-xs"
              >
                <X className="h-3 w-3 mr-1" />
                Limpiar
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Categoría</Label>
              <select
                value={categoriaSeleccionada}
                onChange={(e) => onCategoriaChange(e.target.value)}
                className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-xs"
              >
                <option value="">Todas</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Laboratorio</Label>
              <select
                value={laboratorioSeleccionado}
                onChange={(e) => onLaboratorioChange(e.target.value)}
                className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-xs"
              >
                <option value="">Todos</option>
                {laboratorios.map((lab) => (
                  <option key={lab} value={lab}>
                    {lab}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={className}>{children}</span>;
}

function DescripcionCell({ descripcion }: { descripcion: string }) {
  const [showFull, setShowFull] = useState(false);

  if (!descripcion) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }

  const maxLength = 50;
  const isLong = descripcion.length > maxLength;
  const displayText = isLong && !showFull 
    ? descripcion.substring(0, maxLength) + '...' 
    : descripcion;

  return (
    <div className="relative">
      <div className="text-xs max-w-[150px] break-words">
        {displayText}
        {isLong && (
          <button
            onClick={() => setShowFull(!showFull)}
            className="ml-1 text-primary hover:underline text-[10px] font-medium"
          >
            {showFull ? 'Ver menos' : 'Ver más'}
          </button>
        )}
      </div>
    </div>
  );
}

function DescripcionMobile({ descripcion }: { descripcion: string }) {
  const [showFull, setShowFull] = useState(false);

  if (!descripcion) {
    return <span className="text-xs text-muted-foreground">Sin descripción</span>;
  }

  const maxLength = 50;
  const isLong = descripcion.length > maxLength;
  const displayText = isLong && !showFull 
    ? descripcion.substring(0, maxLength) + '...' 
    : descripcion;

  return (
    <div className="text-xs">
      <span className="font-medium">Descripción:</span>
      <span className="text-muted-foreground ml-1 block sm:inline">
        {displayText}
      </span>
      {isLong && (
        <button
          onClick={() => setShowFull(!showFull)}
          className="ml-1 text-primary hover:underline text-[10px] font-medium block sm:inline"
        >
          {showFull ? 'Ver menos' : 'Ver más'}
        </button>
      )}
    </div>
  );
}

function useBarcodeCapture(onBarcodeScanned: (barcode: string) => void) {
  const bufferRef = useRef<string>("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }

      if (event.key === "Enter") {
        if (bufferRef.current.length > 0) {
          event.preventDefault();
          const barcode = bufferRef.current;
          bufferRef.current = "";
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
          onBarcodeScanned(barcode);
        }
        return;
      }

      if (event.key.length === 1) {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        bufferRef.current += event.key;

        timeoutRef.current = setTimeout(() => {
          bufferRef.current = "";
          timeoutRef.current = null;
        }, 100);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [onBarcodeScanned]);
}

const ITEMS_PER_PAGE = 15;

type CriteriosBusqueda = {
  searchTerm: string;
  selectedProductId: number | null;
  categoriaSeleccionada: string;
  laboratorioSeleccionado: string;
};

// Identifica qué se está buscando (un término de 1 letra equivale a "todos").
const claveBusqueda = (c: CriteriosBusqueda) => {
  const term = c.searchTerm.trim();
  return JSON.stringify([c.selectedProductId, term.length >= 2 ? term : "", c.categoriaSeleccionada, c.laboratorioSeleccionado]);
};

export function ProductosView() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isStockFormOpen, setIsStockFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);
  const [currentStockProduct, setCurrentStockProduct] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState(() => sessionStorage.getItem("searchProductName") || "");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(() => {
    const id = Number(sessionStorage.getItem("searchProductId"));
    return sessionStorage.getItem("searchProductName") && Number.isSafeInteger(id) && id > 0 ? id : null;
  });
  const [products, setProducts] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);
  const [searching, setSearching] = useState(false);
  // Búsqueda a la que corresponden los productos que están en pantalla
  const [resultadosDe, setResultadosDe] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
  const [laboratorioSeleccionado, setLaboratorioSeleccionado] = useState("");

  const [ubicaciones, setUbicaciones] = useState<string[]>([]);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [laboratorios, setLaboratorios] = useState<string[]>([]);
  const [formasFarmaceuticas, setFormasFarmaceuticas] = useState<string[]>([]);

  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [imageViewerData, setImageViewerData] = useState<{
    images: string[];
    productName: string;
    initialIndex: number;
  }>({
    images: [],
    productName: "",
    initialIndex: 0,
  });

  const userRole = localStorage.getItem("userRole") || "admin";
  const isAssistant = userRole === "Asistente";

  const [stockFormData, setStockFormData] = useState<StockFormData>({
    stockActual: 0,
    cantidadAñadir: "",
    productoId: 0,
    productoNombre: "",
    loteId: 0,
    fechaVencimiento: "",
    fechaCompra: "",
    modoNuevoLote: true,
  });

  const { toast } = useToast();

  const claveStockRef = useRef("");
  const guardandoStockRef = useRef(false);
  const [guardandoStock, setGuardandoStock] = useState(false);

  const requestId = useRef(0);
  const criteriaRef = useRef({ searchTerm, selectedProductId, categoriaSeleccionada, laboratorioSeleccionado });
  criteriaRef.current = { searchTerm, selectedProductId, categoriaSeleccionada, laboratorioSeleccionado };

  const openImageViewer = useCallback((images: string[], productName: string, index: number = 0) => {
    setImageViewerData({
      images,
      productName,
      initialIndex: index,
    });
    setImageViewerOpen(true);
  }, []);

  const changeSearchTerm = (value: string) => {
    setSelectedProductId(null);
    setSearchTerm(value);
  };

  useBarcodeCapture(changeSearchTerm);

  useEffect(() => {
    sessionStorage.removeItem("searchProductId");
    sessionStorage.removeItem("searchProductName");
  }, []);

  useEffect(() => {
    const loadBasicData = async () => {
      try {
        setLoading(true);
        const [ubicacionesData, categoriasData, laboratoriosData, formasFarmaceuticasData] = await Promise.all([
          getUbicaciones(),
          getCategorias(),
          getLaboratorios(),
          getFormasFarmaceuticas(),
        ]);

        setUbicaciones(ubicacionesData.map((item) => item.nombre));
        setCategorias(categoriasData.map((item) => item.nombre));
        setLaboratorios(laboratoriosData.map((item) => item.nombre));
        setFormasFarmaceuticas(formasFarmaceuticasData.map((item) => item.nombre_forma));
      } catch (error) {
        console.error("Error cargando datos básicos:", error);
        toast({
          title: "Error",
          description: "No se pudieron cargar los datos necesarios",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadBasicData();
  }, [toast]);

  const loadProductsWithFilters = useCallback(async (page: number = 1) => {
    const criteria = criteriaRef.current;
    const id = ++requestId.current;
    const term = criteria.searchTerm.trim();
    const hasSearch = criteria.selectedProductId !== null || term.length >= 2 ||
      !!criteria.categoriaSeleccionada || !!criteria.laboratorioSeleccionado;
    const isCurrent = () => id === requestId.current && criteria.searchTerm === criteriaRef.current.searchTerm &&
      criteria.selectedProductId === criteriaRef.current.selectedProductId &&
      criteria.categoriaSeleccionada === criteriaRef.current.categoriaSeleccionada &&
      criteria.laboratorioSeleccionado === criteriaRef.current.laboratorioSeleccionado;

    setLoadingAll(!hasSearch);
    setSearching(hasSearch);
    try {
      let response;
      if (criteria.selectedProductId !== null) {
        const product = await getProductoById(criteria.selectedProductId);
        response = { productos: [product], totalPages: 1, total: 1, page: 1 };
      } else if (hasSearch) {
        response = await buscarProductos(term.length >= 2 ? term : "",
          criteria.categoriaSeleccionada || undefined,
          criteria.laboratorioSeleccionado || undefined, page, ITEMS_PER_PAGE);
      } else {
        response = await getAllProductos(page, ITEMS_PER_PAGE);
      }
      if (!isCurrent()) return;
      setResultadosDe(claveBusqueda(criteria));
      setProducts(response.productos);
      setTotalPages(response.totalPages);
      setTotalProducts(response.total);
      setCurrentPage(response.page);
    } catch (error) {
      if (!isCurrent()) return;
      console.error("Error cargando productos:", error);
      toast({ title: "Error", description: hasSearch ? "No se pudieron buscar los productos" : "No se pudieron cargar los productos", variant: "destructive" });
      setResultadosDe(claveBusqueda(criteria));
      if (hasSearch) {
        setProducts([]);
        setTotalPages(0);
        setTotalProducts(0);
      }
    } finally {
      if (isCurrent()) {
        setLoadingAll(false);
        setSearching(false);
      }
    }
  }, [toast]);

  useEffect(() => {
    ++requestId.current;
    const delay = selectedProductId !== null || searchTerm.trim().length < 2 ? 0 : 300;
    const timer = setTimeout(() => { void loadProductsWithFilters(1); }, delay);
    return () => {
      clearTimeout(timer);
      ++requestId.current;
    };
  }, [searchTerm, selectedProductId, categoriaSeleccionada, laboratorioSeleccionado, loadProductsWithFilters]);

  // Lo escrito cambió y todavía no llegan sus resultados: no mostrar la lista anterior
  const resultadosViejos =
    resultadosDe !== claveBusqueda({ searchTerm, selectedProductId, categoriaSeleccionada, laboratorioSeleccionado });
  const cargandoLista = loadingAll || resultadosViejos;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      loadProductsWithFilters(newPage);
    }
  };

  // Se pide de nuevo al servidor: la lista en pantalla puede tener stock viejo
  const handleEdit = async (product: Producto) => {
    if (isAssistant) return;
    try {
      setEditingProduct(await getProductoById(product.idproducto));
      setIsFormOpen(true);
    } catch {
      toast({ title: "Error", description: "No se pudo cargar el producto", variant: "destructive" });
    }
  };

  const handleIncreaseStock = async (productoEnLista: Producto) => {
    let product: Producto;
    try {
      product = await getProductoById(productoEnLista.idproducto);
    } catch {
      toast({ title: "Error", description: "No se pudo cargar el producto", variant: "destructive" });
      return;
    }
    claveStockRef.current = nuevaClave();
    setCurrentStockProduct(product);
    const primerLote = product.lotes && product.lotes.length > 0 ? product.lotes[0] : null;
    setStockFormData({
      stockActual: product.stock_total,
      cantidadAñadir: "",
      productoId: product.idproducto,
      productoNombre: product.nombre,
      loteId: primerLote?.idlote || 0,
      fechaVencimiento: primerLote?.fechaVencimiento || "",
      fechaCompra: primerLote?.fechaCompra || "",
      modoNuevoLote: product.lotes?.length === 0,
    });
    setIsStockFormOpen(true);
  };

  const handleStockSubmit = async () => {
    if (guardandoStockRef.current) return;
    guardandoStockRef.current = true;
    setGuardandoStock(true);
    try {
      const cantidad = Number(stockFormData.cantidadAñadir || "0");
      if (!Number.isInteger(cantidad) || cantidad <= 0) {
        toast({
          title: "Error",
          description: "La cantidad debe ser un número entero mayor a 0",
          variant: "destructive",
        });
        return;
      }

      if (!stockFormData.modoNuevoLote && stockFormData.loteId === 0) {
        toast({
          title: "Error",
          description: "Debe seleccionar un lote existente",
          variant: "destructive",
        });
        return;
      }

      if (stockFormData.modoNuevoLote && !stockFormData.fechaVencimiento) {
        toast({
          title: "Error",
          description: "Debe seleccionar una fecha de vencimiento para el nuevo lote",
          variant: "destructive",
        });
        return;
      }

      if (stockFormData.modoNuevoLote && !stockFormData.fechaCompra) {
        toast({
          title: "Error",
          description: "Debe seleccionar una fecha de compra para el nuevo lote",
          variant: "destructive",
        });
        return;
      }

      await updateStockProducto(
        stockFormData.productoId,
        stockFormData.modoNuevoLote ? 0 : stockFormData.loteId,
        cantidad,
        stockFormData.modoNuevoLote ? stockFormData.fechaVencimiento : undefined,
        stockFormData.modoNuevoLote ? stockFormData.fechaCompra : undefined,
        claveStockRef.current
      );

      toast({
        title: "Stock actualizado",
        description: `Stock de ${stockFormData.productoNombre} aumentado.`,
      });

      await loadProductsWithFilters(currentPage);

      setIsStockFormOpen(false);
      setStockFormData({
        stockActual: 0,
        cantidadAñadir: "",
        productoId: 0,
        productoNombre: "",
        loteId: 0,
        fechaVencimiento: "",
        fechaCompra: "",
        modoNuevoLote: true,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudo actualizar el stock",
        variant: "destructive",
      });
    } finally {
      guardandoStockRef.current = false;
      setGuardandoStock(false);
    }
  };

  const handleDelete = async (productId: number, productName: string) => {
    if (isAssistant) return;

    try {
      await deleteProducto(productId);
      toast({
        title: "Producto eliminado",
        description: `${productName} ha sido eliminado.`,
        variant: "destructive",
      });

      await loadProductsWithFilters(currentPage);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el producto",
        variant: "destructive",
      });
    }
  };

  const handleFormSubmit = async (productData: any, isEditing: boolean) => {
    try {
      const action = isEditing ? "editado" : "agregado";
      toast({
        title: `Producto ${action}`,
        description: `${productData.nombre} ha sido ${action} exitosamente.`,
      });

      setEditingProduct(null);
      setIsFormOpen(false);

      await loadProductsWithFilters(currentPage);
    } catch (error) {
      toast({
        title: "Error",
        description: `No se pudo ${isEditing ? "editar" : "agregar"} el producto`,
        variant: "destructive",
      });
    }
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const clearFilters = () => {
    setCategoriaSeleccionada("");
    setLaboratorioSeleccionado("");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Cargando configuraciones...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ImageViewer
        images={imageViewerData.images}
        productName={imageViewerData.productName}
        open={imageViewerOpen}
        onOpenChange={setImageViewerOpen}
        initialIndex={imageViewerData.initialIndex}
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-primary">
          {isAssistant ? "Visualización de Productos" : "Gestión de Productos"}
        </h1>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:min-w-[350px] md:min-w-[500px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar por nombre, código o escanear..."
              value={searchTerm}
              onChange={(e) => changeSearchTerm(e.target.value)}
              className="pl-10 h-10 border-2 border-[#3A5A40] focus-visible:ring-[#3A5A40] focus-visible:ring-offset-2"
            />
            {searching && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>
          
          <FiltrosProductos
            categorias={categorias}
            laboratorios={laboratorios}
            categoriaSeleccionada={categoriaSeleccionada}
            laboratorioSeleccionado={laboratorioSeleccionado}
            onCategoriaChange={(value) => { setSelectedProductId(null); setCategoriaSeleccionada(value); }}
            onLaboratorioChange={(value) => { setSelectedProductId(null); setLaboratorioSeleccionado(value); }}
            onClearFilters={clearFilters}
          />

          {(categoriaSeleccionada || laboratorioSeleccionado || searchTerm) && (
            <Button
              variant="outline"
              onClick={() => { clearFilters(); changeSearchTerm(""); }}
              className="w-full sm:w-auto"
            >
              <X className="mr-2 h-4 w-4" />
              Limpiar Filtros
            </Button>
          )}

          {!isAssistant && (
            <Dialog
              open={isFormOpen}
              onOpenChange={(open) => {
                setIsFormOpen(open);
                if (!open) {
                  handleFormCancel();
                }
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 whitespace-nowrap w-full sm:w-auto">
                  <Plus className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Agregar Producto</span>
                  <span className="sm:hidden">Agregar</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-0">
                <DialogHeader className="px-6 pt-6">
                  <DialogTitle>
                    {editingProduct
                      ? "Editar Producto"
                      : "Agregar Nuevo Producto"}
                  </DialogTitle>
                </DialogHeader>
                <div className="px-6 pb-6">
                  <FormularioProductos
                    product={editingProduct || undefined}
                    ubicaciones={ubicaciones}
                    categorias={categorias}
                    laboratorios={laboratorios}
                    formasFarmaceuticas={formasFarmaceuticas}
                    onSubmit={handleFormSubmit}
                    onCancel={handleFormCancel}
                  />
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <Dialog open={isStockFormOpen} onOpenChange={setIsStockFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Aumentar Stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm font-medium">
                Producto: {currentStockProduct?.nombre}
              </div>
              <div className="text-sm text-muted-foreground">
                Stock actual: {stockFormData.stockActual} unidades
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={!stockFormData.modoNuevoLote}
                    onChange={() => setStockFormData(prev => ({
                      ...prev,
                      modoNuevoLote: false
                    }))}
                  />
                  Lote existente
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={stockFormData.modoNuevoLote}
                    onChange={() => setStockFormData(prev => ({
                      ...prev,
                      modoNuevoLote: true
                    }))}
                  />
                  Nuevo lote
                </label>
              </div>

              {!stockFormData.modoNuevoLote && currentStockProduct?.lotes && (
                <div className="space-y-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Seleccionar lote</Label>
                    <select
                      value={stockFormData.loteId}
                      onChange={(e) => {
                        const loteId = Number(e.target.value);
                        const lote = currentStockProduct.lotes.find((l: any) => l.idlote === loteId);
                        setStockFormData(prev => ({
                          ...prev,
                          loteId,
                          fechaVencimiento: lote?.fechaVencimiento || '',
                          fechaCompra: lote?.fechaCompra || '',
                        }));
                      }}
                      className="flex h-8 w-full rounded-md border border-input bg-background px-2 py-1 text-xs"
                    >
                      <option value={0}>Seleccionar lote</option>
                      {currentStockProduct.lotes.map((lote: any) => (
                        <option key={lote.idlote} value={lote.idlote}>
                          Lote {lote.idlote} - {lote.stock} u. - Vence: {formatDateToLocal(lote.fechaVencimiento)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {stockFormData.loteId !== 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Fecha de compra</Label>
                        <Input
                          type="date"
                          value={stockFormData.fechaCompra}
                          disabled
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Fecha de vencimiento</Label>
                        <Input
                          type="date"
                          value={stockFormData.fechaVencimiento}
                          disabled
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {stockFormData.modoNuevoLote && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Fecha de compra</Label>
                    <Input
                      type="date"
                      value={stockFormData.fechaCompra}
                      onChange={(e) => setStockFormData(prev => ({
                        ...prev,
                        fechaCompra: e.target.value
                      }))}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Fecha de vencimiento</Label>
                    <Input
                      type="date"
                      value={stockFormData.fechaVencimiento}
                      onChange={(e) => setStockFormData(prev => ({
                        ...prev,
                        fechaVencimiento: e.target.value
                      }))}
                      className="h-8 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Cantidad a añadir</div>
              <Input
                type="number"
                value={stockFormData.cantidadAñadir}
                onChange={(e) =>
                  setStockFormData((prev) => ({
                    ...prev,
                    cantidadAñadir: e.target.value,
                  }))
                }
                placeholder="0"
                className="number-input-no-scroll"
                onWheel={(e) => e.currentTarget.blur()}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Total después del aumento</div>
              <Input
                value={
                  Number(stockFormData.stockActual) + 
                  Number(parseInt(stockFormData.cantidadAñadir || "0") || 0)
                }
                disabled
                className="font-bold"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStockFormOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleStockSubmit}
              className="bg-primary hover:bg-primary/90"
              disabled={
                guardandoStock ||
                !stockFormData.cantidadAñadir ||
                parseInt(stockFormData.cantidadAñadir) <= 0
              }
            >
              {guardandoStock ? "Guardando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card>
        <CardHeader>
          <CardTitle>
            Productos ({totalProducts})
            {cargandoLista && (
              <span className="text-sm font-normal text-muted-foreground ml-2">
                {resultadosViejos && !loadingAll ? "Buscando..." : "Cargando..."}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader className="hidden md:table-header-group">
                <TableRow>
                  <TableHead className="px-4 py-3 w-[90px]">Imagen</TableHead>
                  <TableHead className="px-4 py-3 w-[90px]">Código</TableHead>
                  <TableHead className="px-4 py-3 w-[160px]">N. Comercial</TableHead>
                  <TableHead className="px-4 py-3 w-[160px]">N. Genérico</TableHead>
                  <TableHead className="px-4 py-3 w-[100px]">Ubicación</TableHead>
                  <TableHead className="px-4 py-3 w-[140px]">Stock</TableHead>
                  <TableHead className="px-4 py-3 w-[90px]">Precio</TableHead>
                  <TableHead className="px-4 py-3 w-[90px] text-center">Detalles</TableHead>
                  {!isAssistant && (
                    <TableHead className="px-4 py-3 w-[90px] text-right">Acciones</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {cargandoLista ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="flex justify-center">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      {categoriaSeleccionada || laboratorioSeleccionado || searchTerm
                        ? "No se encontraron productos que coincidan con la búsqueda"
                        : "No hay productos registrados"
                      }
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product) => {
                    const productImages = [getImageUrl(product.imagen)];
                    
                    return (
                      <TableRow key={product.idproducto} className="border-b transition-colors hover:bg-muted/50">
                        <TableCell className="hidden md:table-cell px-4 py-3">
                          <div className="w-16 h-16">
                            <ImageCarousel
                              images={productImages}
                              productName={product.nombre}
                              className="w-16 h-16"
                              onImageClick={(index) => openImageViewer(productImages, product.nombre, index)}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3">
                          <span className="text-xs font-mono font-medium text-primary">
                            {product.codigoP || "—"}
                          </span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3 font-medium w-[160px] truncate" title={product.nombre}>
                          {product.nombre}
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3">
                          <DescripcionCell descripcion={product.descripcion} />
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3 truncate max-w-[90px]" title={product.ubicacion}>
                          {product.ubicacion}
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3">
                          <LotesDesglose lotes={product.lotes || []} productName={product.nombre} />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleIncreaseStock(product)}
                            className="h-6 text-xs px-2 mt-1"
                          >
                            <Package className="h-2.5 w-2.5 mr-1" />
                            Añadir
                          </Button>
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3">
                          <div className="text-sm font-semibold">
                            Bs {Number(product.precio_venta).toFixed(2)}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell px-4 py-3 text-center">
                          <DetallesProductoDialog product={product}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 px-3"
                            >
                              <Info className="h-4 w-4 mr-1" />
                              Ver
                            </Button>
                          </DetallesProductoDialog>
                        </TableCell>
                        {!isAssistant && (
                          <TableCell className="hidden md:table-cell px-4 py-3 text-right">
                            <div className="flex justify-end space-x-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEdit(product)}
                                className="h-8 w-8 p-0"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                  >
                                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      ¿Estás seguro?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Esta acción no se puede deshacer.
                                      Esto eliminará permanentemente el
                                      producto "{product.nombre}".
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>
                                      Cancelar
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleDelete(
                                          product.idproducto,
                                          product.nombre,
                                        )
                                      }
                                    >
                                      Eliminar
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        )}

                        <TableCell className="md:hidden px-4 py-3">
                          <div className="space-y-3">
                            <div className="flex items-start gap-3">
                              <div className="w-20 h-20 flex-shrink-0">
                                <ImageCarousel
                                  images={productImages}
                                  productName={product.nombre}
                                  className="w-20 h-20"
                                  onImageClick={(index) => openImageViewer(productImages, product.nombre, index)}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium">{product.nombre}</div>
                                {product.codigoP && (
                                  <div className="text-xs font-mono text-primary mt-0.5">
                                    Código: {product.codigoP}
                                  </div>
                                )}
                                <div className="mt-1">
                                  <DetallesProductoDialog product={product}>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 px-2 text-xs"
                                    >
                                      <Info className="h-3 w-3 mr-1" />
                                      Ver detalles
                                    </Button>
                                  </DetallesProductoDialog>
                                </div>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <DescripcionMobile descripcion={product.descripcion} />
                              
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                  <div className="text-xs font-medium text-muted-foreground mb-1">UBICACIÓN</div>
                                  <div>{product.ubicacion}</div>
                                </div>
                                <div>
                                  <div className="text-xs font-medium text-muted-foreground mb-1">PRECIO</div>
                                  <div className="font-semibold">Bs {Number(product.precio_venta).toFixed(2)}</div>
                                </div>
                              </div>

                              <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">STOCK</div>
                                <LotesDesglose lotes={product.lotes || []} productName={product.nombre} />
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleIncreaseStock(product)}
                                  className="h-6 text-xs px-2 mt-1"
                                >
                                  <Package className="h-2.5 w-2.5 mr-1" />
                                  Añadir
                                </Button>
                              </div>
                            </div>

                            {!isAssistant && (
                              <div className="flex gap-2 pt-2 border-t">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEdit(product)}
                                  className="flex-1"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-1" />
                                  Editar
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="flex-1"
                                    >
                                      <Trash2 className="h-3.5 w-3.5 mr-1 text-destructive" />
                                      Eliminar
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        ¿Estás seguro?
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Esta acción no se puede deshacer.
                                        Esto eliminará permanentemente el
                                        producto "{product.nombre}".
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>
                                        Cancelar
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() =>
                                          handleDelete(
                                            product.idproducto,
                                            product.nombre,
                                          )
                                        }
                                      >
                                        Eliminar
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {products.length > 0 && !cargandoLista && totalPages > 1 && (
            <div className="flex items-center justify-between px-2 py-4 border-t mt-4">
              <div className="text-sm text-muted-foreground">
                Mostrando {((currentPage - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, totalProducts)} de {totalProducts} productos
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="sr-only">Página anterior</span>
                </Button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNumber;
                    if (totalPages <= 5) {
                      pageNumber = i + 1;
                    } else if (currentPage <= 3) {
                      pageNumber = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNumber = totalPages - 4 + i;
                    } else {
                      pageNumber = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNumber}
                        variant={currentPage === pageNumber ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePageChange(pageNumber)}
                        className="w-8 h-8"
                      >
                        {pageNumber}
                      </Button>
                    );
                  })}
                  
                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <>
                      <span className="text-muted-foreground">...</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(totalPages)}
                        className="w-8 h-8"
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                  <span className="sr-only">Página siguiente</span>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}