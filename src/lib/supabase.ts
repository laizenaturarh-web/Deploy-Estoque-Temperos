import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Product, InventoryLog, MovementType } from '../types';
import { INITIAL_PRODUCTS, INITIAL_LOGS } from '../data/mockData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('your-project')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const STORAGE_KEY_PRODUCTS = 'supabase_inventory_products_v1';
const STORAGE_KEY_LOGS = 'supabase_inventory_logs_v1';

// Local storage helpers for fallback mode
function getLocalProducts(): Product[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (!data) {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading localStorage products:', err);
    return INITIAL_PRODUCTS;
  }
}

function saveLocalProducts(products: Product[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  } catch (err) {
    console.error('Error saving localStorage products:', err);
  }
}

function getLocalLogs(): InventoryLog[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_LOGS);
    if (!data) {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(INITIAL_LOGS));
      return INITIAL_LOGS;
    }
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading localStorage logs:', err);
    return INITIAL_LOGS;
  }
}

function saveLocalLogs(logs: InventoryLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
  } catch (err) {
    console.error('Error saving localStorage logs:', err);
  }
}

// Database API operations
export async function getProducts(): Promise<{ data: Product[]; source: 'supabase' | 'local'; error?: string }> {
  if (supabase && isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch error, falling back to local:', error.message);
        return { data: getLocalProducts(), source: 'local', error: error.message };
      }
      return { data: (data as Product[]) || [], source: 'supabase' };
    } catch (err: any) {
      console.warn('Supabase query failed, using local storage:', err);
      return { data: getLocalProducts(), source: 'local', error: err.message };
    }
  }

  return { data: getLocalProducts(), source: 'local' };
}

export async function addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Product | null; error?: string }> {
  const newProduct: Product = {
    ...product,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `prod-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (supabase && isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([
          {
            name: product.name,
            sku: product.sku || null,
            category: product.category,
            quantity: Number(product.quantity) || 0,
            min_quantity: Number(product.min_quantity) || 0,
            unit: product.unit || 'un',
            price: Number(product.price) || 0,
            location: product.location || null,
            description: product.description || null,
          }
        ])
        .select()
        .single();

      if (error) {
        console.warn('Supabase insert failed, saving locally:', error);
        // Fallback to local
        const current = getLocalProducts();
        const updated = [newProduct, ...current];
        saveLocalProducts(updated);
        return { data: newProduct, error: `Salvo localmente (Erro Supabase: ${error.message})` };
      }
      return { data: data as Product };
    } catch (err: any) {
      const current = getLocalProducts();
      const updated = [newProduct, ...current];
      saveLocalProducts(updated);
      return { data: newProduct, error: `Salvo localmente (${err.message})` };
    }
  }

  const current = getLocalProducts();
  const updated = [newProduct, ...current];
  saveLocalProducts(updated);
  return { data: newProduct };
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<{ data: Product | null; error?: string }> {
  const updatePayload = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  if (supabase && isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .update(updatePayload)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.warn('Supabase update failed, updating locally:', error);
        const current = getLocalProducts();
        const updated = current.map(p => p.id === id ? { ...p, ...updatePayload } : p);
        saveLocalProducts(updated);
        const found = updated.find(p => p.id === id) || null;
        return { data: found, error: `Atualizado localmente (Erro Supabase: ${error.message})` };
      }
      return { data: data as Product };
    } catch (err: any) {
      const current = getLocalProducts();
      const updated = current.map(p => p.id === id ? { ...p, ...updatePayload } : p);
      saveLocalProducts(updated);
      return { data: updated.find(p => p.id === id) || null, error: `Atualizado localmente (${err.message})` };
    }
  }

  const current = getLocalProducts();
  const updated = current.map(p => p.id === id ? { ...p, ...updatePayload } : p);
  saveLocalProducts(updated);
  return { data: updated.find(p => p.id === id) || null };
}

export async function deleteProduct(id: string): Promise<{ success: boolean; error?: string }> {
  if (supabase && isSupabaseConfigured) {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        console.warn('Supabase delete error:', error);
        const current = getLocalProducts().filter(p => p.id !== id);
        saveLocalProducts(current);
        return { success: true, error: `Excluído localmente (${error.message})` };
      }
      return { success: true };
    } catch (err: any) {
      const current = getLocalProducts().filter(p => p.id !== id);
      saveLocalProducts(current);
      return { success: true, error: `Excluído localmente (${err.message})` };
    }
  }

  const current = getLocalProducts().filter(p => p.id !== id);
  saveLocalProducts(current);
  return { success: true };
}

export async function registerMovement(
  product: Product,
  type: MovementType,
  amount: number,
  reason?: string
): Promise<{ product: Product | null; log: InventoryLog | null; error?: string }> {
  const previousQuantity = product.quantity;
  let newQuantity = previousQuantity;

  if (type === 'IN') {
    newQuantity = previousQuantity + amount;
  } else if (type === 'OUT') {
    newQuantity = Math.max(0, previousQuantity - amount);
  } else if (type === 'ADJUST') {
    newQuantity = Math.max(0, amount);
  }

  const quantityChanged = Math.abs(newQuantity - previousQuantity);

  const newLog: InventoryLog = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `log-${Date.now()}`,
    product_id: product.id,
    product_name: product.name,
    type,
    quantity_changed: quantityChanged,
    previous_quantity: previousQuantity,
    new_quantity: newQuantity,
    reason: reason || (type === 'IN' ? 'Entrada manual' : type === 'OUT' ? 'Saída manual' : 'Ajuste de inventário'),
    created_at: new Date().toISOString(),
  };

  // Update product quantity
  const updatedProductResult = await updateProduct(product.id, { quantity: newQuantity });

  // Save log
  if (supabase && isSupabaseConfigured) {
    try {
      await supabase.from('inventory_logs').insert([
        {
          product_id: product.id,
          product_name: product.name,
          type,
          quantity_changed: quantityChanged,
          previous_quantity: previousQuantity,
          new_quantity: newQuantity,
          reason: newLog.reason,
        }
      ]);
    } catch (err) {
      console.warn('Failed to save log to Supabase, logging locally:', err);
    }
  }

  const currentLogs = getLocalLogs();
  saveLocalLogs([newLog, ...currentLogs]);

  return {
    product: updatedProductResult.data,
    log: newLog,
    error: updatedProductResult.error
  };
}

export async function getInventoryLogs(): Promise<{ data: InventoryLog[] }> {
  if (supabase && isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('inventory_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (!error && data) {
        return { data: data as InventoryLog[] };
      }
    } catch (err) {
      console.warn('Failed to fetch logs from Supabase, using local:', err);
    }
  }

  return { data: getLocalLogs() };
}

export const SUPABASE_SQL_SCHEMA = `-- ==============================================================================
-- SCHEMA COMPLETO SUPABASE: TABELAS, STORAGE E POLÍTICAS DE SEGURANÇA (RLS)
-- ==============================================================================

-- 1. EXTENSÕES NECESSÁRIAS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABELA DE PRODUTOS
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    sku TEXT,
    category TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    min_quantity INTEGER NOT NULL DEFAULT 0,
    unit TEXT DEFAULT 'un',
    price NUMERIC(10, 2) DEFAULT 0.00,
    location TEXT,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índices para busca rápida
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_products_name ON public.products(name);

-- 3. TABELA DE HISTÓRICO / AUDITORIA DE MOVIMENTAÇÕES DE ESTOQUE
CREATE TABLE IF NOT EXISTS public.inventory_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'IN' (Entrada), 'OUT' (Saída), 'ADJUST' (Ajuste/Balanço)
    quantity_changed INTEGER NOT NULL,
    previous_quantity INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Índice para ordenação e filtro por produto
CREATE INDEX IF NOT EXISTS idx_inventory_logs_product_id ON public.inventory_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_created_at ON public.inventory_logs(created_at DESC);

-- 4. TRIGGER PARA ATUALIZAR O CAMPO updated_at AUTOMATICAMENTE
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_products_updated_at ON public.products;
CREATE TRIGGER tr_products_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 5. HABILITAR ROW LEVEL SECURITY (RLS) NAS TABELAS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;

-- 6. POLÍTICAS DE ACESSO (RLS) PARA AS TABELAS
DROP POLICY IF EXISTS "Permitir leitura total produtos" ON public.products;
CREATE POLICY "Permitir leitura total produtos" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir insercao produtos" ON public.products;
CREATE POLICY "Permitir insercao produtos" ON public.products FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir atualizacao produtos" ON public.products;
CREATE POLICY "Permitir atualizacao produtos" ON public.products FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Permitir exclusao produtos" ON public.products;
CREATE POLICY "Permitir exclusao produtos" ON public.products FOR DELETE USING (true);

DROP POLICY IF EXISTS "Permitir leitura logs" ON public.inventory_logs;
CREATE POLICY "Permitir leitura logs" ON public.inventory_logs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir insercao logs" ON public.inventory_logs;
CREATE POLICY "Permitir insercao logs" ON public.inventory_logs FOR INSERT WITH CHECK (true);

-- ==============================================================================
-- 7. SUPABASE STORAGE (BUCKET E POLÍTICAS DE ARMAZENAMENTO)
-- ==============================================================================

-- Criação do Bucket de Armazenamento para imagens de produtos / anexos (público)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880, -- Limite de 5MB por arquivo
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

-- Habilitar RLS no Storage (caso ainda não esteja ativo)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS DE ARMAZENAMENTO (STORAGE.OBJECTS):

-- 7.1 Leitura Pública dos Arquivos do Bucket
DROP POLICY IF EXISTS "Permitir visualizacao publica de imagens" ON storage.objects;
CREATE POLICY "Permitir visualizacao publica de imagens"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- 7.2 Upload de Arquivos / Imagens
DROP POLICY IF EXISTS "Permitir upload de imagens de produtos" ON storage.objects;
CREATE POLICY "Permitir upload de imagens de produtos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images');

-- 7.3 Atualização / Sobrescrita de Arquivos
DROP POLICY IF EXISTS "Permitir atualizacao de imagens de produtos" ON storage.objects;
CREATE POLICY "Permitir atualizacao de imagens de produtos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-images')
WITH CHECK (bucket_id = 'product-images');

-- 7.4 Exclusão de Arquivos / Imagens
DROP POLICY IF EXISTS "Permitir exclusao de imagens de produtos" ON storage.objects;
CREATE POLICY "Permitir exclusao de imagens de produtos"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-images');
`;
