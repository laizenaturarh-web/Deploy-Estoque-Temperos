import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  Plus, 
  AlertTriangle, 
  RotateCcw,
  Package,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import confetti from 'canvas-confetti';

import { Product, InventoryLog, StockStatus, FilterState, MovementType } from './types';
import { 
  getProducts, 
  addProduct, 
  updateProduct, 
  deleteProduct, 
  registerMovement, 
  getInventoryLogs,
  isSupabaseConfigured
} from './lib/supabase';
import { DEFAULT_CATEGORIES } from './data/mockData';

import { Header } from './components/Header';
import { StatsCards } from './components/StatsCards';
import { ProductTable } from './components/ProductTable';
import { ProductCardGrid } from './components/ProductCardGrid';
import { ProductFormModal } from './components/ProductFormModal';
import { QuickMovementModal } from './components/QuickMovementModal';
import { MovementHistoryModal } from './components/MovementHistoryModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ToastContainer, ToastMessage } from './components/Toast';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [dataSource, setDataSource] = useState<'supabase' | 'local'>('local');
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Views
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState<StockStatus>('all');
  const [sortBy, setSortBy] = useState<'name' | 'quantity' | 'min_quantity' | 'price' | 'updated_at'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [movementProduct, setMovementProduct] = useState<Product | null>(null);
  const [defaultMovementType, setDefaultMovementType] = useState<MovementType>('IN');

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, description?: string) => {
    const newToast: ToastMessage = {
      id: `toast-${Date.now()}-${Math.random()}`,
      type,
      title,
      description,
    };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load initial data
  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data, source, error } = await getProducts();
      setProducts(data);
      setDataSource(source);
      
      const logsResult = await getInventoryLogs();
      setLogs(logsResult.data);

      if (error) {
        addToast('info', 'Banco de Dados', `Operando em modo local: ${error}`);
      }
    } catch (err: any) {
      console.error('Failed to load data:', err);
      addToast('error', 'Erro ao carregar dados', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute active categories dynamically
  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search term
        const term = search.toLowerCase();
        const matchesSearch =
          !term ||
          p.name.toLowerCase().includes(term) ||
          (p.sku && p.sku.toLowerCase().includes(term)) ||
          p.category.toLowerCase().includes(term) ||
          (p.location && p.location.toLowerCase().includes(term)) ||
          (p.description && p.description.toLowerCase().includes(term));

        // Category filter
        const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;

        // Stock status filter
        const qty = Number(p.quantity) || 0;
        const min = Number(p.min_quantity) || 0;
        let matchesStatus = true;
        if (selectedStatus === 'critical' || selectedStatus === 'low') {
          matchesStatus = qty > 0 && qty <= min;
        } else if (selectedStatus === 'out_of_stock') {
          matchesStatus = qty === 0;
        } else if (selectedStatus === 'normal') {
          matchesStatus = qty > min;
        }

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        let valA: any = a[sortBy];
        let valB: any = b[sortBy];

        if (sortBy === 'name' || sortBy === 'category') {
          valA = (valA || '').toString().toLowerCase();
          valB = (valB || '').toString().toLowerCase();
          return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }

        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });
  }, [products, search, selectedCategory, selectedStatus, sortBy, sortOrder]);

  // Handlers for products
  const handleCreateOrUpdateProduct = async (
    productData: Omit<Product, 'id' | 'created_at' | 'updated_at'>
  ) => {
    if (productToEdit) {
      const result = await updateProduct(productToEdit.id, productData);
      if (result.data) {
        setProducts((prev) => prev.map((p) => (p.id === productToEdit.id ? result.data! : p)));
        addToast('success', 'Produto Atualizado', `"${productData.name}" foi atualizado.`);
      }
    } else {
      const result = await addProduct(productData);
      if (result.data) {
        setProducts((prev) => [result.data!, ...prev]);
        addToast('success', 'Produto Cadastrado', `"${productData.name}" cadastrado com sucesso.`);
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.85 }
        });
      }
    }
  };

  const handleOpenDelete = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await deleteProduct(productToDelete.id);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      addToast('success', 'Produto Excluído', `"${productToDelete.name}" foi removido do estoque.`);
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    } catch (err: any) {
      addToast('error', 'Erro ao excluir', err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleQuickMovement = (product: Product, defaultType: MovementType) => {
    setMovementProduct(product);
    setDefaultMovementType(defaultType);
    setIsMovementModalOpen(true);
  };

  const handleConfirmMovement = async (
    product: Product,
    type: MovementType,
    amount: number,
    reason: string
  ) => {
    const result = await registerMovement(product, type, amount, reason);
    if (result.product) {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? result.product! : p)));
      if (result.log) {
        setLogs((prev) => [result.log!, ...prev]);
      }
      const typeLabel = type === 'IN' ? 'Entrada' : type === 'OUT' ? 'Saída' : 'Ajuste';
      addToast('success', `${typeLabel} Registrada`, `${product.name}: saldo atualizado para ${result.product.quantity} ${result.product.unit || 'un'}`);
    }
  };

  const handleToggleSort = (field: 'name' | 'quantity' | 'min_quantity' | 'price' | 'updated_at') => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleExportCSV = () => {
    if (products.length === 0) {
      addToast('info', 'Aviso', 'Não há produtos para exportar.');
      return;
    }

    const headers = ['Nome', 'SKU', 'Categoria', 'Quantidade Atual', 'Quantidade Mínima', 'Unidade', 'Preço Unitário (R$)', 'Valor Total (R$)', 'Status', 'Localização', 'Observações'];
    
    const rows = products.map((p) => {
      const qty = Number(p.quantity) || 0;
      const minQty = Number(p.min_quantity) || 0;
      const price = Number(p.price) || 0;
      const status = qty === 0 ? 'Esgotado' : qty <= minQty ? 'Estoque Baixo' : 'Normal';

      return [
        `"${p.name.replace(/"/g, '""')}"`,
        `"${(p.sku || '').replace(/"/g, '""')}"`,
        `"${p.category.replace(/"/g, '""')}"`,
        qty,
        minQty,
        `"${p.unit || 'un'}"`,
        price.toFixed(2),
        (qty * price).toFixed(2),
        `"${status}"`,
        `"${(p.location || '').replace(/"/g, '""')}"`,
        `"${(p.description || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `relatorio_estoque_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Relatório Exportado', 'Download do arquivo CSV iniciado.');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 flex flex-col font-sans selection:bg-emerald-500 selection:text-white pb-12">
      
      {/* Header Bar */}
      <Header
        onNewProduct={() => {
          setProductToEdit(null);
          setIsProductModalOpen(true);
        }}
        onOpenHistory={() => setIsHistoryModalOpen(true)}
        onOpenCategories={() => setIsCategoryModalOpen(true)}
        onExportCSV={handleExportCSV}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 lg:px-6 pt-4">
        
        {/* KPI / Stats Cards */}
        <StatsCards
          products={products}
          currentStatusFilter={selectedStatus}
          onSelectStatusFilter={(status) => setSelectedStatus(status)}
        />

        {/* Filter and Control Bar */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-3 mb-4 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-main-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar produto por nome, SKU, categoria ou localização..."
                className="w-full pl-9 pr-8 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/80"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-2">
              
              {/* Category Filter */}
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                <select
                  id="select-filter-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-2.5 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="ALL">Todas as Categorias</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <select
                id="select-filter-status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as StockStatus)}
                className="px-2.5 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="all">Todos os Status</option>
                <option value="low">⚠️ Estoque Baixo</option>
                <option value="out_of_stock">❌ Esgotados</option>
                <option value="normal">✅ Estoque Normal</option>
              </select>

              {/* View mode toggle (Table / Grid) */}
              <div className="flex items-center bg-[#0B1120] p-0.5 rounded-lg border border-slate-800">
                <button
                  id="btn-view-table"
                  onClick={() => setViewMode('table')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'table' ? 'bg-[#1E293B] text-emerald-400' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Exibir em Tabela"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  id="btn-view-cards"
                  onClick={() => setViewMode('cards')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewMode === 'cards' ? 'bg-[#1E293B] text-emerald-400' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Exibir em Cards"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

          </div>

          {/* Active Filter Indicators */}
          {(selectedCategory !== 'ALL' || selectedStatus !== 'all' || search) && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-slate-800/80 text-[11px]">
              <span className="text-slate-400">Filtros:</span>
              
              {selectedCategory !== 'ALL' && (
                <span className="px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                  Categoria: {selectedCategory}
                  <button onClick={() => setSelectedCategory('ALL')} className="hover:text-white ml-0.5">×</button>
                </span>
              )}

              {selectedStatus !== 'all' && (
                <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  Status: {selectedStatus === 'low' ? 'Estoque Baixo' : selectedStatus === 'out_of_stock' ? 'Esgotados' : 'Normal'}
                  <button onClick={() => setSelectedStatus('all')} className="hover:text-white ml-0.5">×</button>
                </span>
              )}

              {search && (
                <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                  Busca: "{search}"
                  <button onClick={() => setSearch('')} className="hover:text-white ml-0.5">×</button>
                </span>
              )}

              <button
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSelectedStatus('all');
                  setSearch('');
                }}
                className="text-[11px] text-slate-400 hover:text-white underline ml-auto cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>

        {/* Products List (Table or Card Grid) */}
        {isLoading ? (
          <div className="py-16 text-center">
            <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2.5" />
            <p className="text-xs text-slate-400">Carregando catálogo...</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-2 text-[11px] text-slate-400 px-1">
              <span>
                Exibindo <strong className="text-white font-mono">{filteredProducts.length}</strong> de <strong className="text-white font-mono">{products.length}</strong> produtos
              </span>
              <span className="hidden sm:inline">
                Use <strong className="text-emerald-400 font-mono">+</strong> e <strong className="text-rose-400 font-mono">-</strong> para ajuste de estoque
              </span>
            </div>

            {viewMode === 'table' ? (
              <ProductTable
                products={filteredProducts}
                onEdit={(p) => {
                  setProductToEdit(p);
                  setIsProductModalOpen(true);
                }}
                onDelete={handleOpenDelete}
                onQuickMovement={handleQuickMovement}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onToggleSort={handleToggleSort}
              />
            ) : (
              <ProductCardGrid
                products={filteredProducts}
                onEdit={(p) => {
                  setProductToEdit(p);
                  setIsProductModalOpen(true);
                }}
                onDelete={handleOpenDelete}
                onQuickMovement={handleQuickMovement}
              />
            )}
          </div>
        )}

      </main>

      {/* Product Form Modal (Create / Edit) */}
      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setProductToEdit(null);
        }}
        onSubmit={handleCreateOrUpdateProduct}
        productToEdit={productToEdit}
        existingCategories={categories}
      />

      {/* Quick Movement Modal (Stock In / Stock Out / Adjust) */}
      <QuickMovementModal
        isOpen={isMovementModalOpen}
        onClose={() => {
          setIsMovementModalOpen(false);
          setMovementProduct(null);
        }}
        product={movementProduct}
        defaultType={defaultMovementType}
        onConfirm={handleConfirmMovement}
      />

      {/* History of Movements Modal */}
      <MovementHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        logs={logs}
      />

      {/* Category Manager Modal */}
      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        products={products}
        categories={categories}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setProductToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        product={productToDelete}
        isDeleting={isDeleting}
      />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

    </div>
  );
}
