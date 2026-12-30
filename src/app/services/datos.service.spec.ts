import { TestBed } from '@angular/core/testing';
import { crearDatosIniciales } from '../models/datos-iniciales';
import { Cuenta, DatosApp, Gasto, Ingreso } from '../models/finanzas.model';
import { DatosService } from './datos.service';
import { StorageService } from './storage.service';

class StorageFalso {
  guardado: DatosApp | null = null;
  fallar = false;

  async leer() {
    if (this.fallar) throw new Error('fallo');
    return this.guardado;
  }

  async guardar(datos: DatosApp) {
    if (this.fallar) throw new Error('fallo');
    this.guardado = structuredClone(datos);
  }
}

const cuenta: Cuenta = {
  id: 'c1',
  nombre: 'Cuenta A',
  entidad: 'Banco A',
  tipo: 'debito',
  destino: 'Pruebas',
  color: '#3880ff',
  icono: 'wallet',
  saldoInicial: 1050,
  archivada: false,
};

const gasto: Gasto = {
  id: 'm1',
  tipo: 'gasto',
  monto: 2000,
  fecha: '2026-01-15',
  nota: '',
  cuentaId: 'c1',
  categoriaId: 'comida',
};

describe('DatosService', () => {
  let storage: StorageFalso;

  function crearServicio(): DatosService {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: StorageService, useValue: storage }],
    });
    return TestBed.inject(DatosService);
  }

  beforeEach(() => {
    storage = new StorageFalso();
  });

  it('empieza sin cuentas y con categorías', async () => {
    const servicio = crearServicio();
    await servicio.cargar();
    expect(servicio.cuentas()).toEqual([]);
    expect(servicio.categorias().length).toBeGreaterThan(0);
  });

  it('conserva los datos al volver a abrir la app', async () => {
    const antes = crearServicio();
    await antes.cargar();
    await antes.guardarCuenta(cuenta);
    await antes.guardarMovimiento(gasto);

    const despues = crearServicio();
    await despues.cargar();
    expect(despues.cuentas()).toEqual([cuenta]);
    expect(despues.movimientos()).toEqual([gasto]);
  });

  it('edita en lugar de duplicar cuando el id ya existe', async () => {
    const servicio = crearServicio();
    await servicio.cargar();
    await servicio.guardarCuenta(cuenta);
    await servicio.guardarCuenta({ ...cuenta, nombre: 'Cuenta B' });
    expect(servicio.cuentas().map((c) => c.nombre)).toEqual(['Cuenta B']);
  });

  it('no pierde cambios hechos al mismo tiempo', async () => {
    const servicio = crearServicio();
    await servicio.cargar();
    await Promise.all([
      servicio.guardarCuenta(cuenta),
      servicio.guardarCuenta({ ...cuenta, id: 'c2' }),
    ]);
    expect(storage.guardado?.cuentas.map((c) => c.id)).toEqual(['c1', 'c2']);
  });

  it('elimina una cuenta sin uso, pero no una con movimientos', async () => {
    const servicio = crearServicio();
    await servicio.cargar();
    await servicio.guardarCuenta(cuenta);
    await servicio.guardarCuenta({ ...cuenta, id: 'c2' });
    await servicio.guardarMovimiento(gasto);

    await servicio.eliminarCuenta('c2');
    await expect(servicio.eliminarCuenta('c1')).rejects.toThrow();
    expect(servicio.cuentas().map((c) => c.id)).toEqual(['c1']);
  });

  it('guarda y elimina un reparto completo sin tocar lo demás', async () => {
    const servicio = crearServicio();
    await servicio.cargar();
    await servicio.guardarMovimiento(gasto);
    const parte: Ingreso = {
      id: 'p1',
      tipo: 'ingreso',
      monto: 100,
      fecha: '2026-01-15',
      nota: '',
      cuentaId: 'c1',
      fuente: 'otro',
      repartoId: 'r1',
    };
    await servicio.agregarMovimientos([parte, { ...parte, id: 'p2', cuentaId: 'c2' }]);
    expect(servicio.movimientos().map((m) => m.id)).toEqual(['m1', 'p1', 'p2']);
    await servicio.eliminarReparto('r1');
    expect(storage.guardado?.movimientos.map((m) => m.id)).toEqual(['m1']);
  });

  it('elimina movimientos', async () => {
    const servicio = crearServicio();
    await servicio.cargar();
    await servicio.guardarMovimiento(gasto);
    await servicio.eliminarMovimiento(gasto.id);
    expect(storage.guardado?.movimientos).toEqual([]);
  });

  it('no muestra un cambio que no se pudo guardar y se recupera después', async () => {
    const servicio = crearServicio();
    await servicio.cargar();
    storage.fallar = true;
    await expect(servicio.guardarCuenta(cuenta)).rejects.toThrow();
    expect(servicio.cuentas()).toEqual([]);

    storage.fallar = false;
    await servicio.guardarCuenta(cuenta);
    expect(servicio.cuentas()).toEqual([cuenta]);
  });

  it('abre datos de la versión 1 y conserva todo', async () => {
    const { metas, ...anterior } = { ...crearDatosIniciales(), version: 1, cuentas: [cuenta] };
    storage.guardado = anterior as DatosApp;
    const servicio = crearServicio();
    await servicio.cargar();
    expect(servicio.errorCarga()).toBe(false);
    await servicio.guardarMovimiento(gasto);
    expect(storage.guardado).toEqual({
      ...crearDatosIniciales(),
      cuentas: [cuenta],
      movimientos: [gasto],
    });
  });

  it('no sobrescribe datos de una versión que no entiende', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    storage.guardado = { ...crearDatosIniciales(), version: 99 };
    const servicio = crearServicio();
    await servicio.cargar();
    expect(servicio.errorCarga()).toBe(true);
    await expect(servicio.guardarCuenta(cuenta)).rejects.toThrow();
    expect(storage.guardado.version).toBe(99);
  });
});
