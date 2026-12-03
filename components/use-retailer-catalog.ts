"use client";

import { useCallback, useEffect, useState } from "react";
import { CATALOG_SOURCES, type CatalogSourceKey } from "@/lib/catalog-sources";
import { isCatalogProduct, isRecord, mergeCatalogProducts } from "@/lib/catalog-products";
import type { CuratedProduct } from "@/lib/curated-catalog";
import type { CatalogPage } from "@/lib/retailer-catalog";

type SourceState = {
  key: CatalogSourceKey;
  page: number;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
};

async function requestPage(key: CatalogSourceKey, page: number, signal?: AbortSignal): Promise<CatalogPage> {
  const response = await fetch(`/api/catalog-products?source=${key}&page=${page}`, {
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000),
  });
  const body: unknown = await response.json();
  if (!response.ok) throw new Error(isRecord(body) && typeof body.error === "string"
    ? body.error : "More products couldn't be loaded. Please retry.");
  if (!isRecord(body) || !Array.isArray(body.products) ||
      !body.products.every(isCatalogProduct) || typeof body.hasMore !== "boolean") {
    throw new Error("The catalog response couldn't be read. Please retry.");
  }
  return { products: body.products, hasMore: body.hasMore };
}

export function useRetailerCatalog() {
  const [products, setProducts] = useState<CuratedProduct[]>([]);
  const [sources, setSources] = useState<SourceState[]>(() =>
    CATALOG_SOURCES.map((source) => ({ key: source.key, page: 0, hasMore: true, loading: true, error: null })));

  const fetchPage = useCallback((key: CatalogSourceKey, page: number, signal?: AbortSignal) =>
    requestPage(key, page, signal).then(({ products: incoming, hasMore }) => {
      if (signal?.aborted) return;
      setProducts((current) => mergeCatalogProducts(current, incoming));
      setSources((current) => current.map((source) => source.key === key
        ? { key, page, hasMore, loading: false, error: null } : source));
    }, (error: unknown) => {
      if (signal?.aborted) return;
      const message = error instanceof Error ? error.message : "More products couldn't be loaded. Please retry.";
      setSources((current) => current.map((source) => source.key === key
        ? { ...source, loading: false, error: message } : source));
    }), []);

  useEffect(() => {
    const controller = new AbortController();
    for (const source of CATALOG_SOURCES) void fetchPage(source.key, 1, controller.signal);
    return () => controller.abort();
  }, [fetchPage]);

  function loadMore(keys: CatalogSourceKey[]) {
    const requests = sources.filter((source) => keys.includes(source.key) && !source.loading && source.hasMore);
    if (!requests.length) return;
    setSources((current) => current.map((source) => requests.some((request) => request.key === source.key)
      ? { ...source, loading: true, error: null } : source));
    for (const source of requests) void fetchPage(source.key, source.page + 1);
  }

  return { products, sources, loadMore };
}
