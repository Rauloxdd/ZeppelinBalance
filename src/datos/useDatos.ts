import { useCallback, useEffect, useState } from 'react';
import * as r from './repos';
import type { Categoria, Cuenta, DescuentoFijo, Gasto, Movimiento, Objetivo, PagoSaldo, Sueldo } from '../dominio/tipos';

interface Datos {
  cuentas: Cuenta[]; objetivos: Objetivo[]; movimientos: Movimiento[]; categorias: Categoria[];
  gastos: Gasto[]; pagos: PagoSaldo[]; sinAsignarPorCuenta: Record<string, number>; sueldo: Sueldo | null; descuentos: DescuentoFijo[];
}
const vacio: Datos = { cuentas: [], objetivos: [], movimientos: [], categorias: [], gastos: [], pagos: [], sinAsignarPorCuenta: {}, sueldo: null, descuentos: [] };

export function useDatos() {
  const [datos, setDatos] = useState<Datos>(vacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      const [cuentas, objetivos, movimientos, categorias, gastos, pagos, sinAsignarPorCuenta, sueldo, descuentos] = await Promise.all([
        r.listarCuentas(), r.listarObjetivos(), r.listarMovimientos(), r.listarCategorias(), r.listarGastos(), r.listarPagos(), r.listarSinAsignar(), r.listarSueldo(), r.listarDescuentos(),
      ]);
      setDatos({ cuentas, objetivos, movimientos, categorias, gastos, pagos, sinAsignarPorCuenta, sueldo, descuentos });
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { void recargar(); }, [recargar]);
  return { ...datos, cargando, error, recargar };
}
