import React, { useState, useEffect } from 'react';
import { X, Package, Layers, AlertCircle, Plus, DollarSign, MapPin, FileText, Barcode } from 'lucide-react';
import { Product } from '../types';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (productData: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  productToEdit?: Product | null;
  existingCategories: string[];
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  productToEdit,
  existingCategories,
}) => {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [quantity, setQuantity] = useState<number | ''>('');
  const [minQuantity, setMinQuantity] = useState<number | ''>('');
  const [unit, setUnit] = useState('un');
  const [price, setPrice] = useState<number | ''>('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name || '');
      setSku(productToEdit.sku || '');
      setCategory(productToEdit.category || '');
      setQuantity(productToEdit.quantity ?? 0);
      setMinQuantity(productToEdit.min_quantity ?? 0);
      setUnit(productToEdit.unit || 'un');
      setPrice(productToEdit.price ?? '');
      setLocation(productToEdit.location || '');
      setDescription(productToEdit.description || '');
      setIsAddingNewCategory(false);
    } else {
      setName('');
      setSku('');
      setCategory(existingCategories[0] || 'Geral');
      setQuantity(0);
      setMinQuantity(5);
      setUnit('un');
      setPrice('');
      setLocation('');
      setDescription('');
      setIsAddingNewCategory(false);
    }
    setErrors({});
  }, [productToEdit, isOpen, existingCategories]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Nome do produto é obrigatório';
    if (quantity === '' || Number(quantity) < 0) newErrors.quantity = 'Informe uma quantidade válida (>= 0)';
    if (minQuantity === '' || Number(minQuantity) < 0) newErrors.minQuantity = 'Informe uma quantidade mínima válida (>= 0)';
    
    const finalCategory = isAddingNewCategory ? newCategoryInput.trim() : category;
    if (!finalCategory) newErrors.category = 'Selecione ou insira uma categoria';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const finalCategory = isAddingNewCategory ? newCategoryInput.trim() : category;
      
      await onSubmit({
        name: name.trim(),
        sku: sku.trim() || undefined,
        category: finalCategory,
        quantity: Number(quantity) || 0,
        min_quantity: Number(minQuantity) || 0,
        unit: unit.trim() || 'un',
        price: price === '' ? 0 : Number(price),
        location: location.trim() || undefined,
        description: description.trim() || undefined,
      });
      onClose();
    } catch (err) {
      console.error('Error submitting form:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl overflow-hidden my-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#0B1120]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {productToEdit ? 'Editar Produto' : 'Cadastrar Novo Produto'}
              </h2>
              <p className="text-[11px] text-slate-400">
                Configure estoque e parâmetros de alerta mínimo
              </p>
            </div>
          </div>
          <button
            id="btn-close-product-modal"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5 max-h-[78vh] overflow-y-auto">
          
          {/* Nome do Produto */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Nome do Produto <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="input-product-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Teclado Mecânico RGB, Parafuso Sextavado M8..."
                className={`w-full px-3 py-1.5 bg-[#0B1120] border rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs ${
                  errors.name ? 'border-rose-500' : 'border-slate-800'
                }`}
                autoFocus
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-[11px] text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.name}
              </p>
            )}
          </div>

          {/* Categoria e SKU */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Categoria <span className="text-rose-400">*</span>
              </label>
              
              {!isAddingNewCategory ? (
                <div className="space-y-1">
                  <select
                    id="select-product-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {existingCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsAddingNewCategory(true)}
                    className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Criar nova categoria
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex gap-1.5">
                    <input
                      id="input-new-category"
                      type="text"
                      value={newCategoryInput}
                      onChange={(e) => setNewCategoryInput(e.target.value)}
                      placeholder="Nova categoria..."
                      className="w-full px-3 py-1 bg-[#0B1120] border border-slate-800 rounded-lg text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setIsAddingNewCategory(false)}
                      className="px-2.5 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
              {errors.category && (
                <p className="mt-1 text-[11px] text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {errors.category}
                </p>
              )}
            </div>

            {/* SKU / Código */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Barcode className="w-3 h-3 text-slate-400" /> Código / SKU
              </label>
              <input
                id="input-product-sku"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Ex: PROD-001, 789123456..."
                className="w-full px-3 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Quantidade Inicial vs Quantidade Mínima (Requisito Principal) */}
          <div className="p-3 rounded-lg bg-[#0B1120] border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5" /> Controle de Quantidades & Alerta Mínimo
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Quantidade Atual */}
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Quantidade Atual <span className="text-rose-400">*</span>
                </label>
                <input
                  id="input-product-quantity"
                  type="number"
                  min="0"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0"
                  className={`w-full px-2.5 py-1.5 bg-[#0F172A] border rounded-lg text-white font-mono font-bold text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    errors.quantity ? 'border-rose-500' : 'border-slate-700'
                  }`}
                />
                {errors.quantity && (
                  <p className="mt-0.5 text-[10px] text-rose-400">{errors.quantity}</p>
                )}
              </div>

              {/* Quantidade Mínima */}
              <div>
                <label className="block text-[11px] font-medium text-amber-300 mb-1 flex items-center gap-1">
                  Quantidade Mínima <span className="text-rose-400">*</span>
                </label>
                <input
                  id="input-product-min-quantity"
                  type="number"
                  min="0"
                  value={minQuantity}
                  onChange={(e) => setMinQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="5"
                  className={`w-full px-2.5 py-1.5 bg-[#0F172A] border rounded-lg text-amber-300 font-mono font-bold text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 ${
                    errors.minQuantity ? 'border-rose-500' : 'border-amber-500/50'
                  }`}
                />
                {errors.minQuantity && (
                  <p className="mt-0.5 text-[10px] text-rose-400">{errors.minQuantity}</p>
                )}
              </div>

              {/* Unidade */}
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Unidade
                </label>
                <select
                  id="select-product-unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-2 py-1.5 bg-[#0F172A] border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="un">un (Unidade)</option>
                  <option value="cx">cx (Caixa)</option>
                  <option value="pct">pct (Pacote)</option>
                  <option value="kg">kg (Quilograma)</option>
                  <option value="g">g (Grama)</option>
                  <option value="l">l (Litro)</option>
                  <option value="ml">ml (Mililitro)</option>
                  <option value="m">m (Metro)</option>
                  <option value="gal">gal (Galão)</option>
                </select>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 leading-normal">
              💡 <strong className="text-slate-300">Regra de Alerta:</strong> Status "Estoque Baixo" ativa automaticamente quando quantidade ≤ mínima.
            </p>
          </div>

          {/* Preço e Localização */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-emerald-400" /> Preço Unitário (R$)
              </label>
              <input
                id="input-product-price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0.00"
                className="w-full px-3 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-400" /> Localização / Prateleira
              </label>
              <input
                id="input-product-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex: Prateleira A1, Gaveta 3, Depósito B"
                className="w-full px-3 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Descrição / Observações */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1">
              <FileText className="w-3 h-3 text-slate-400" /> Observações / Detalhes
            </label>
            <textarea
              id="input-product-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Especificações, fornecedor padrão, notas..."
              className="w-full px-3 py-1.5 bg-[#0B1120] border border-slate-800 rounded-lg text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
            />
          </div>

          {/* Modal Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              id="btn-cancel-product"
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-product"
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <>Salvando...</>
              ) : productToEdit ? (
                'Salvar Alterações'
              ) : (
                'Cadastrar Produto'
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
